import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

export default function Print() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Lembar PPsp";
    api.get(`/assessments/${id}`)
      .then((res) => setData(res.data))
      .catch(() => setError("Data penilaian gagal dimuat"));
  }, [id]);

  if (!data) return <div className="container mt-4">{error || "Memuat..."}</div>;

  const a = data.data;
  const paket = data.package;
  const items = [...a.items].sort((x, y) => x.element.sort_order - y.element.sort_order);

  const baris = (type) => items.filter((i) => i.element.type === type).map((i) => (
    <tr key={i.id}>
      <td className="text-center">{i.element.sort_order}</td>
      <td>{i.element.description}</td>
      <td className="text-center">{i.is_competent ? "√" : ""}</td>
      <td className="text-center">{i.is_competent ? "" : "√"}</td>
      <td>{i.note_type !== "NONE" && (i.note_type === "POSITIVE" ? "(+) " : "(-) ")}{i.note}</td>
    </tr>
  ));

  const kesimpulan = ["BELUM_KOMPETEN", "CUKUP_KOMPETEN", "KOMPETEN", "SANGAT_KOMPETEN"];

  return (
    <div className="container my-4" style={{ maxWidth: 800 }}>
      <button className="btn btn-primary mb-3 d-print-none" onClick={() => window.print()}>Cetak</button>

      <div className="d-flex justify-content-between">
        <div className="border border-dark px-3 py-1 fw-bold">DOKUMEN NEGARA</div>
        <div className="border border-dark px-3 py-1 fw-bold">{paket.package_code}</div>
      </div>

      <div className="text-center my-3 fw-bold">
        <div>UJI KOMPETENSI KEAHLIAN</div>
        <div>TAHUN PELAJARAN {paket.academic_year}</div>
        <div className="mt-2">LEMBAR PENILAIAN</div>
      </div>

      <div>Satuan Pendidikan: Sekolah Menengah Kejuruan</div>
      <div>Konsentrasi Keahlian: {a.participant.classroom.major.name}</div>
      <div>Kode: {paket.competency_code}</div>
      <div>Alokasi Waktu: {paket.duration_hours} Jam</div>
      <div>Bentuk Soal: Penugasan Perorangan</div>
      <div>Judul Tugas: {paket.task_title}</div>
      <hr />
      <div className="mb-2">Nama Peserta: {a.participant.name} ({a.participant.classroom.name})</div>

      <table className="table table-bordered border-dark table-sm">
        <thead className="text-center align-middle">
          <tr><th>No</th><th>Elemen Kompetensi</th><th>Kompeten</th><th>Belum Kompeten</th><th>Catatan</th></tr>
        </thead>
        <tbody>
          <tr><th></th><th colSpan={4}>I. Kriteria Elemen Kompetensi Utama</th></tr>
          {baris("MAIN")}
          <tr><th></th><th colSpan={4}>II. Kriteria Elemen Kompetensi Pendukung</th></tr>
          {baris("SUPPORTING")}
        </tbody>
      </table>

      <p>
        <b>Kesimpulan Akhir: </b>
        {kesimpulan.map((k) => (
          <span key={k} className={`me-3 ${k === a.conclusion ? "fw-bold" : "text-decoration-line-through"}`}>
            {k.replace("_", " ")}
          </span>
        ))}
      </p>
      <p><b>Nilai: {a.final_score}</b></p>
      {a.external_correction_notes && <p>Catatan koreksi: {a.external_correction_notes}</p>}

      <div className="d-flex justify-content-end mt-4 text-center">
        <div>
          <div>................, {new Date(a.created_at).toLocaleDateString("id-ID", { dateStyle: "long" })}</div>
          <div>{a.assessor_slot === "PENILAI_1" ? "Penilai 1" : "Penilai 2"}</div>
          <div style={{ height: 70 }} />
          <div>{a.assessor.name}</div>
        </div>
      </div>
    </div>
  );
}