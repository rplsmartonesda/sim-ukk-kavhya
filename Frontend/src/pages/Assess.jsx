import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";


function predikat(elements, jawaban, skor, min) {
  const utama = elements.filter((e) => e.type === "MAIN");
  const pendukung = elements.filter((e) => e.type === "SUPPORTING");
  const lulus = pendukung.filter((e) => jawaban[e.id]?.is_competent).length;
  const belum = ["BELUM_KOMPETEN", 0, min - 1];

  if (utama.some((e) => !jawaban[e.id]?.is_competent) || (skor !== "" && skor < min)) return belum;
  if (lulus === pendukung.length) return ["SANGAT_KOMPETEN", Math.max(91, min), 100];
  if (lulus >= Math.ceil(pendukung.length / 2)) return ["KOMPETEN", Math.max(75, min), 90];
  return min <= 74 ? ["CUKUP_KOMPETEN", min, 74] : belum;
}

export default function Assess() {
  const { participantId } = useParams();
  const [data, setData] = useState(null);
  const [jawaban, setJawaban] = useState({});
  const [skor, setSkor] = useState("");
  const [skorRevisi, setSkorRevisi] = useState("");
  const [catatan, setCatatan] = useState("");
  const [nilaiSendiri, setNilaiSendiri] = useState(false);
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    document.title = "Penilaian";

    async function load() {
      try {
        const me = (await api.get("/me")).data.data;
        const sessions = (await api.get("/sessions")).data.data;

        const session = sessions
          .filter((s) => s.participants.some((p) => p.id == participantId))
          .sort((a, b) => b.id - a.id)[0];
        const slot = session?.internal_assessor_id === me.id ? "PENILAI_1"
          : session?.external_assessor_id === me.id ? "PENILAI_2" : null;

        if (!slot) return setMessage("Anda tidak ditugaskan untuk peserta ini");

        const paket = (await api.get(`/packages/${session.package_id}`)).data.data;
        const recap = (await api.get(`/recap?classroom_id=${session.classroom_id}`)).data.data.recap;
        const row = recap.find((r) => r.participant.id == participantId);
        const draft = (await api.get(`/sessions/${session.id}/participants/${participantId}/draft`)).data.data;

        if (draft) {
          setJawaban(Object.fromEntries(draft.items.map((i) => [i.element_id, {
            is_competent: !!i.is_competent, note_type: i.note_type, note: i.note,
          }])));
          setSkor(draft.final_score);
          setNilaiSendiri(true);
        }

        setData({ session, slot, paket, row });
      } catch {
        setMessage("Data gagal dimuat");
      }
    }

    load();
  }, [participantId, reload]);

  if (!data) return <div className="container mt-4">{message || "Memuat..."}</div>;

  const { session, slot, paket, row } = data;
  const p1 = row?.penilai_1;
  const nilaiSaya = slot === "PENILAI_1" ? p1 : row?.penilai_2;
  const bolehIsi = !nilaiSaya && (slot === "PENILAI_1" || !!session.external_present);
  const tampilForm = bolehIsi && (slot === "PENILAI_1" || nilaiSendiri);
  const [hasil, min, max] = predikat(paket.elements, jawaban, skor, paket.min_passing_score);

  function isi(id, field, value) {
    setJawaban({ ...jawaban, [id]: { ...jawaban[id], [field]: value } });
  }

  async function kirim(request, sukses) {
    try {
      await request();
      setMessage(sukses);
      setReload(reload + 1);
    } catch (err) {
      const errors = err.response?.data?.errors;
      setMessage(errors
        ? Object.values(errors).flat().join(" | ")
        : err.response?.data?.message ?? "Terjadi kesalahan");
    }
  }

  function simpan(status) {
    const items = paket.elements
      .filter((e) => jawaban[e.id]?.is_competent !== undefined)
      .map((e) => ({ element_id: e.id, note_type: "NONE", note: null, ...jawaban[e.id] }));

    if (status === "FINAL" && items.length < paket.elements.length) return setMessage("Semua elemen wajib diisi");
    if (skor === "") return setMessage("Skor wajib diisi");

    kirim(() => api.post("/assessments", {
      session_id: session.id, participant_id: participantId, package_id: paket.id,
      assessor_slot: slot, final_score: skor, status, items,
    }), status === "FINAL" ? "Nilai final tersimpan" : "Draft tersimpan");
  }

  function validasi(status) {
    kirim(() => api.put(`/assessments/${p1.id}/externalvalidate`, {
      external_validation_status: status,
      external_correction_notes: catatan || null,
      final_score: status === "REVISED" ? Number(skorRevisi) : null,
    }), "Validasi tersimpan");
  }

  return (
    <div className="container mt-4 mb-5">
      <h3>{row?.participant.name}</h3>
      <p className="text-muted">Sesi {session.start_date} sampai {session.end_date}, Anda {slot}</p>
      {message && <div className="alert alert-info">{message}</div>}

      {nilaiSaya && (
        <div className="alert alert-success">
          Nilai Anda: {nilaiSaya.conclusion}, skor {nilaiSaya.final_score}
        </div>
      )}

      {slot === "PENILAI_2" && (
        <div className="card card-body mb-3">
          <h5>Validasi nilai Penilai 1</h5>
          {!p1 && <p className="mb-0">Penilai 1 belum menyimpan nilai final.</p>}
          {p1 && <p>{p1.conclusion}, skor {p1.final_score}</p>}

          {p1 && p1.validation_status !== "PENDING" && (
            <div className="alert alert-success mb-0">Sudah diproses: {p1.validation_status}</div>
          )}

          {p1?.validation_status === "PENDING" && (
            <>
              <div>
                <button className="btn btn-success mb-3" onClick={() => validasi("VALIDATED")}>
                  Setuju dengan nilai ini
                </button>
              </div>
              <label className="form-label">Tidak setuju? Isi skor baru dan alasannya</label>
              <input type="number" min="0" max="100" className="form-control mb-2" placeholder="Skor baru"
                value={skorRevisi} onChange={(e) => setSkorRevisi(e.target.value)} />
              <textarea className="form-control mb-2" placeholder="Alasan revisi"
                value={catatan} onChange={(e) => setCatatan(e.target.value)} />
              <div>
                <button className="btn btn-warning" disabled={skorRevisi === "" || !catatan}
                  onClick={() => validasi("REVISED")}>Revisi skor</button>
              </div>
            </>
          )}
        </div>
      )}

      {slot === "PENILAI_2" && bolehIsi && (
        <button className="btn btn-primary mb-2" onClick={() => setNilaiSendiri(!nilaiSendiri)}>
          {nilaiSendiri ? "Tutup form penilaian" : "Beri nilai sendiri sebagai Penilai 2"}
        </button>
      )}

      {tampilForm && (
        <>
          {paket.elements.map((e) => (
            <div className="card card-body mb-2" key={e.id}>
              <div className="mb-2">{e.type === "MAIN" ? "Utama" : "Pendukung"} {e.sort_order}. {e.description}</div>
              <div className="row g-2 align-items-center">
                <div className="col-md-3">
                  {[["Kompeten", true], ["Belum", false]].map(([label, value]) => (
                    <label className="me-3" key={label}>
                      <input type="radio" className="form-check-input me-1" name={`el-${e.id}`}
                        checked={jawaban[e.id]?.is_competent === value}
                        onChange={() => isi(e.id, "is_competent", value)} />
                      {label}
                    </label>
                  ))}
                </div>
                <div className="col-md-3">
                  <select className="form-select" value={jawaban[e.id]?.note_type ?? "NONE"}
                    onChange={(ev) => isi(e.id, "note_type", ev.target.value)}>
                    <option value="NONE">Tanpa catatan</option>
                    <option value="POSITIVE">Catatan positif</option>
                    <option value="NEGATIVE">Catatan negatif</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <input className="form-control" placeholder="Catatan" value={jawaban[e.id]?.note ?? ""}
                    onChange={(ev) => isi(e.id, "note", ev.target.value)} />
                </div>
              </div>
            </div>
          ))}

          <div className="card card-body mt-3">
            <div className="mb-2">Pratinjau: <b>{hasil}</b>, skor sah {min} sampai {max}</div>
            <input type="number" min="0" max="100" className="form-control mb-2" placeholder="Skor akhir"
              value={skor} onChange={(e) => setSkor(e.target.value === "" ? "" : Number(e.target.value))} />
            <div>
              <button className="btn btn-outline-secondary me-2" onClick={() => simpan("DRAFT")}>Simpan draft</button>
              <button className="btn btn-primary" onClick={() => simpan("FINAL")}>Simpan final</button>
            </div>
            {message && <div className="alert alert-info mt-3 mb-0">{message}</div>}
          </div>
        </>
      )}
    </div>
  );
}