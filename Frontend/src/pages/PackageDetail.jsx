import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

const kosong = { type: "MAIN", sort_order: 1, description: "" };

export default function PackageDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [minScore, setMinScore] = useState("");
  const [form, setForm] = useState(kosong);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/packages/${id}`);
        setData(res.data.data);
        setMinScore(res.data.data.min_passing_score);
      } catch {
        setMessage("Data paket gagal dimuat");
      }
    }

    load();
  }, [id, reload]);

  async function kirim(request, sukses) {
    try {
      await request();
      setMessage(sukses);
      setReload((n) => n + 1);
      return true;
    } catch (err) {
      setMessage(err.response?.data?.message ?? "Terjadi kesalahan");
      return false;
    }
  }

  function simpanNilai(e) {
    e.preventDefault();
    kirim(() => api.put(`/packages/${id}/min-score`, { min_passing_score: minScore }), "Nilai minimum disimpan");
  }

  async function simpanElemen(e) {
    e.preventDefault();
    const berhasil = await kirim(
      () => editId ? api.put(`/elements/${editId}`, form) : api.post(`/packages/${id}/elements`, form),
      "Elemen disimpan",
    );
    if (berhasil) batal();
  }

  function hapus(elementId) {
    if (!window.confirm("Hapus elemen ini?")) return;
    kirim(() => api.delete(`/elements/${elementId}`), "Elemen dihapus");
  }

  function edit(el) {
    setEditId(el.id);
    setForm({ type: el.type, sort_order: el.sort_order, description: el.description });
  }

  function batal() {
    setEditId(null);
    setForm(kosong);
  }

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  if (!data) return <div className="container mt-4">{message || "Memuat..."}</div>;

  return (
    <div className="container mt-4 mb-5">
      <h3>{data.task_title}</h3>
      <p className="text-muted">{data.package_code}, {data.competency_code}</p>

      {message && <div className="alert alert-info">{message}</div>}

      <form className="row g-2 mb-4" onSubmit={simpanNilai}>
        <label className="col-12">Nilai minimum kelulusan</label>
        <div className="col-auto">
          <input type="number" min="1" max="100" className="form-control" required
            value={minScore} onChange={(e) => setMinScore(e.target.value)} />
        </div>
        <div className="col-auto"><button className="btn btn-primary">Simpan nilai</button></div>
      </form>

      <h5>{editId ? "Ubah elemen" : "Tambah elemen"}</h5>
      <form className="row g-2 mb-4" onSubmit={simpanElemen}>
        <div className="col-md-2">
          <select name="type" className="form-select" value={form.type} onChange={onChange}>
            <option value="MAIN">Utama</option>
            <option value="SUPPORTING">Pendukung</option>
          </select>
        </div>
        <div className="col-md-2">
          <input type="number" min="1" name="sort_order" className="form-control" required
            value={form.sort_order} onChange={onChange} />
        </div>
        <div className="col-md-6">
          <input name="description" className="form-control" placeholder="Deskripsi elemen" required
            value={form.description} onChange={onChange} />
        </div>
        <div className="col-md-2 d-flex gap-2">
          <button className="btn btn-primary">Simpan</button>
          {editId && <button type="button" className="btn btn-outline-secondary" onClick={batal}>Batal</button>}
        </div>
      </form>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr><th>Jenis</th><th>No</th><th>Deskripsi</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {data.elements.map((el) => (
              <tr key={el.id}>
                <td>{el.type === "MAIN" ? "Utama" : "Pendukung"}</td>
                <td>{el.sort_order}</td>
                <td>{el.description}</td>
                <td className="text-nowrap">
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => edit(el)}>Ubah</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => hapus(el.id)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}