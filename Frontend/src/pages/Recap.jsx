import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../api";

export default function Recap() {
  const role = localStorage.getItem("role");
  const halamanRemedial = useLocation().pathname === "/remedials";
  const [classrooms, setClassrooms] = useState([]);
  const [classroomId, setClassroomId] = useState("");
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState([]);
  const [assessors, setAssessors] = useState([]);
  const [form, setForm] = useState({
    start_date: "", end_date: "",
    internal_assessor_id: "", external_assessor_id: "", external_present: true,
  });
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    document.title = "Rekap";

    async function load() {
      try {
        const kelas = await api.get("/classrooms");
        const rekap = await api.get("/recap", { params: { classroom_id: classroomId } });
        setClassrooms(kelas.data.data);
        setData(rekap.data.data);
        if (role === "KAPRODI") {
          setAssessors((await api.get("/assessors")).data.data);
        }
      } catch {
        setMessage("Data rekap gagal dimuat");
      }
    }

    load();
  }, [classroomId, reload, role]);

  function pilih(id) {
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  }

  async function buatRemedial(e) {
    e.preventDefault();

    try {
      const peserta = (await api.get("/participants")).data.data.find((p) => p.id === selected[0]);

      await api.post("/remedials", {
        ...form,
        session_name: "Remedial",
        participant_ids: selected,
        classroom_id: peserta.classroom_id,
        package_id: peserta.package_id,
      });

      setMessage("Sesi remedial dibuat, menunggu validasi Kurikulum");
      setSelected([]);
      setReload(reload + 1);
    } catch (err) {
      setMessage(err.response?.data?.message ?? "Gagal membuat remedial");
    }
  }

  if (!data) return <div className="container mt-4">{message || "Memuat..."}</div>;

  const nilai = (p) => (p ? (
    <>{p.final_score} ({p.assessor_name}) <Link to={`/assessments/${p.id}/print`}>Cetak</Link></>
  ) : "-");

  const baris = halamanRemedial
    ? data.recap.filter((r) => r.final_conclusion === "BELUM_KOMPETEN")
    : data.recap;

  return (
    <div className="container mt-4 mb-5">
      <h3>{halamanRemedial ? "Kelola remedial" : "Rekap penilaian"}</h3>
      {message && <div className="alert alert-info">{message}</div>}

      <select className="form-select w-auto mb-3" value={classroomId}
        onChange={(e) => { setClassroomId(e.target.value); setSelected([]); }}>
        <option value="">Semua kelas</option>
        {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              {role === "KAPRODI" && <th>Remedial</th>}
              <th>Nama</th><th>Kelas</th><th>Penilai 1</th><th>Penilai 2</th><th>Rata-rata</th><th>Hasil</th>
            </tr>
          </thead>
          <tbody>
            {baris.length === 0 && (
              <tr><td colSpan={7} className="text-center text-muted">
                {halamanRemedial ? "Belum ada peserta yang perlu remedial." : "Belum ada data."}
              </td></tr>
            )}
            {baris.map((r) => (
              <tr key={r.participant.id} className={r.needs_review ? "table-warning" : ""}>
                {role === "KAPRODI" && (
                  <td>
                    {r.final_conclusion === "BELUM_KOMPETEN" && (
                      <input type="checkbox" className="form-check-input"
                        checked={selected.includes(r.participant.id)}
                        onChange={() => pilih(r.participant.id)} />
                    )}
                  </td>
                )}
                <td>{r.participant.name}</td>
                <td>{r.participant.class_name}</td>
                <td>{nilai(r.penilai_1)}</td>
                <td>{nilai(r.penilai_2)}</td>
                <td>{r.average_score ?? "-"}</td>
                <td>{r.final_conclusion ?? "Belum selesai"}{r.needs_review && " (selisih > 10)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected.length > 0 && (
        <form className="card card-body" onSubmit={buatRemedial}>
          <h5>Sesi remedial untuk {selected.length} peserta</h5>
          <div className="row g-2">
            {[["internal_assessor_id", "Penguji internal", "INTERNAL"], ["external_assessor_id", "Penguji eksternal", "EXTERNAL"]].map(([name, label, type]) => (
              <div className="col-md-6" key={name}>
                <label className="form-label">{label}</label>
                <select className="form-select" required value={form[name]}
                  onChange={(e) => setForm({ ...form, [name]: e.target.value })}>
                  <option value="">Pilih penguji</option>
                  {assessors.filter((a) => a.assessor_type === type).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
            ))}
            <div className="col-12">
              <label>
                <input type="checkbox" className="form-check-input me-2" checked={form.external_present}
                  onChange={(e) => setForm({ ...form, external_present: e.target.checked })} />
                Penguji eksternal hadir
              </label>
            </div>
            {["start_date", "end_date"].map((name) => (
              <div className="col-md-4" key={name}>
                <label className="form-label">{name === "start_date" ? "Tanggal mulai" : "Tanggal selesai"}</label>
                <input type="date" className="form-control" required value={form[name]}
                  onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
              </div>
            ))}
            <div className="col-md-4 align-self-end">
              <button className="btn btn-primary">Buat remedial</button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}