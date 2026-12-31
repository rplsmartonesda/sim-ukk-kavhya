import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const kosong = {
  major_id: "", academic_year: "", package_code: "", competency_code: "",
  task_title: "", duration_hours: 7, min_passing_score: 61, is_active: true,
};

const isian = [
  ["package_code", "Kode paket", "text"],
  ["competency_code", "Kode kompetensi", "text"],
  ["task_title", "Judul tugas", "text"],
  ["academic_year", "Tahun pelajaran", "text"],
  ["duration_hours", "Durasi (jam)", "number"],
  ["min_passing_score", "Nilai minimum", "number"],
];

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [majors, setMajors] = useState([]);
  const [form, setForm] = useState(kosong);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    document.title = "Paket UKK";

    async function load() {
      try {
        setPackages((await api.get("/packages")).data.data);
        setMajors((await api.get("/majors")).data.data);
      } catch {
        setMessage("Data paket gagal dimuat");
      }
    }

    load();
  }, [reload]);

  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  function batal() {
    setEditId(null);
    setForm(kosong);
  }

  function edit(p) {
    setEditId(p.id);
    setForm({ ...p, is_active: !!p.is_active });
  }

  async function kirim(request, sukses) {
    try {
      await request();
      setMessage(sukses);
      batal();
      setReload(reload + 1);
    } catch (err) {
      const errors = err.response?.data?.errors;
      setMessage(errors
        ? Object.values(errors).flat().join(" | ")
        : err.response?.data?.message ?? "Terjadi kesalahan");
    }
  }

  function simpan(e) {
    e.preventDefault();
    kirim(() => editId ? api.put(`/packages/${editId}`, form) : api.post("/packages", form), "Paket disimpan");
  }

  function hapus(id) {
    if (window.confirm("Hapus paket ini?")) {
      kirim(() => api.delete(`/packages/${id}`), "Paket dihapus");
    }
  }

  return (
    <div className="container mt-4 mb-5">
      <h3 className="mb-3">Paket UKK</h3>
      {message && <div className="alert alert-info">{message}</div>}

      <form className="card card-body mb-3" onSubmit={simpan}>
        <h5>{editId ? "Ubah paket" : "Tambah paket"}</h5>
        <div className="row g-2">
          <div className="col-md-3">
            <label className="form-label">Jurusan</label>
            <select className="form-select" name="major_id" value={form.major_id} onChange={onChange} required>
              <option value="">Pilih jurusan</option>
              {majors.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          {isian.map(([name, label, type]) => (
            <div className="col-md-3" key={name}>
              <label className="form-label">{label}</label>
              <input className="form-control" name={name} type={type} value={form[name]} onChange={onChange} required />
            </div>
          ))}
          <div className="col-12">
            <label>
              <input type="checkbox" className="form-check-input me-2" name="is_active"
                checked={form.is_active} onChange={onChange} />
              Paket aktif
            </label>
          </div>
          <div className="col-12">
            <button className="btn btn-primary me-2">Simpan</button>
            {editId && <button type="button" className="btn btn-outline-secondary" onClick={batal}>Batal</button>}
          </div>
        </div>
      </form>

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr><th>Kode</th><th>Judul tugas</th><th>Tahun</th><th>Nilai minimum</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {packages.map((p) => (
              <tr key={p.id}>
                <td>{p.package_code}</td>
                <td>{p.task_title}</td>
                <td>{p.academic_year}</td>
                <td>{p.min_passing_score}</td>
                <td className="text-nowrap">
                  <Link className="btn btn-sm btn-primary me-2" to={`/packages/${p.id}`}>Kelola</Link>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => edit(p)}>Ubah</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => hapus(p.id)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}