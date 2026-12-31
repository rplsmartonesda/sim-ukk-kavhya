import { useEffect, useState } from "react";
import api from "../api";

const jurusanKosong = { code: "", name: "" };
const kelasKosong = { major_id: "", name: "", academic_year: "" };

export default function Master() {
    const [majors, setMajors] = useState([])
    const [classrooms, setClassrooms] = useState([])
    const [jurusan, setJurusan] = useState(jurusanKosong)
    const [kelas, setKelas] = useState(kelasKosong)
    const [jurusanId, setJurusanId] = useState(null)
    const [kelasId, setKelasId] = useState(null)
    const [message, setMessage] = useState('')
    const [reload, setReload] = useState(0)

    useEffect(() => {
        document.title = 'Master Data'

        Promise.all([api.get('/majors'), api.get('/classrooms')])
            .then(([j, k]) => {
                setMajors(j.data.data)
                setClassrooms(k.data.data)
            })
            .catch(() => setMessage('Gagal memuat data master'))
    }, [reload])

    function batalJurusan() {
        setJurusanId(null)
        setJurusan(jurusanKosong)
    }

    function batalKelas() {
        setKelasId(null)
        setKelas(kelasKosong)
    }

    async function kirim(request, sukses, selesai) {
        try {
            await request()
            setMessage(sukses)
            selesai?.()
            setReload((n) => n + 1)
        } catch (err) {
            const errors = err.response?.data?.errors
            setMessage(errors
                ? Object.values(errors).flat().join(' | ')
                : err.response?.data?.message ?? 'Terjadi kesalahan')
        }
    }

    function simpanJurusan(e) {
        e.preventDefault()
        kirim(() => jurusanId ? api.put(`/majors/${jurusanId}`, jurusan) : api.post('/majors', jurusan), 'Jurusan disimpan', batalJurusan)
    }

    function simpanKelas(e) {
        e.preventDefault()
        kirim(() => kelasId ? api.put(`/classrooms/${kelasId}`, kelas) : api.post('/classrooms', kelas), 'Kelas disimpan', batalKelas)
    }

    function hapus(url, label) {
        if (window.confirm(`Hapus ${label}?`)) {
            kirim(() => api.delete(url), `${label} dihapus`)
        }
    }

    return (
        <div className="container mt-4 mb-5">
            <h3 className="mb-3">Master Data</h3>
            {message && <div className="alert alert-info">{message}</div>}

            <h5>{jurusanId ? 'Ubah jurusan' : 'Jurusan'}</h5>
            <form className="row g-2 mb-3" onSubmit={simpanJurusan}>
                <div className="col-md-2">
                    <input className="form-control" name="code" placeholder="Kode" required
                        value={jurusan.code} onChange={(e) => setJurusan({ ...jurusan, code: e.target.value })} />
                </div>
                <div className="col-md-7">
                    <input className="form-control" name="major_name" placeholder="Nama jurusan" required
                        value={jurusan.name} onChange={(e) => setJurusan({ ...jurusan, name: e.target.value })} />
                </div>
                <div className="col-md-3">
                    <button className="btn btn-primary me-2">Simpan</button>
                    {jurusanId && <button type="button" className="btn btn-outline-secondary" onClick={batalJurusan}>Batal</button>}
                </div>
            </form>

            <div className="table-responsive mb-5">
                <table className="table table-hover align-middle">
                    <thead>
                        <tr><th>Kode</th><th>Nama</th><th>Aksi</th></tr>
                    </thead>
                    <tbody>
                        {majors.map((m) => (
                            <tr key={m.id}>
                                <td>{m.code}</td>
                                <td>{m.name}</td>
                                <td className="text-nowrap">
                                    <button className="btn btn-sm btn-outline-primary me-2"
                                        onClick={() => { setJurusanId(m.id); setJurusan({ code: m.code, name: m.name }) }}>Ubah</button>
                                    <button className="btn btn-sm btn-outline-danger"
                                        onClick={() => hapus(`/majors/${m.id}`, `Jurusan ${m.code}`)}>Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h5>{kelasId ? 'Ubah kelas' : 'Kelas'}</h5>
            <form className="row g-2 mb-3" onSubmit={simpanKelas}>
                <div className="col-md-4">
                    <select className="form-select" name="major_id" required
                        value={kelas.major_id} onChange={(e) => setKelas({ ...kelas, major_id: e.target.value })}>
                        <option value="">Pilih jurusan</option>
                        {majors.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                </div>
                <div className="col-md-3">
                    <input className="form-control" name="class_name" placeholder="Nama kelas" required
                        value={kelas.name} onChange={(e) => setKelas({ ...kelas, name: e.target.value })} />
                </div>
                <div className="col-md-2">
                    <input className="form-control" name="academic_year" placeholder="Tahun pelajaran" required
                        value={kelas.academic_year} onChange={(e) => setKelas({ ...kelas, academic_year: e.target.value })} />
                </div>
                <div className="col-md-3">
                    <button className="btn btn-primary me-2">Simpan</button>
                    {kelasId && <button type="button" className="btn btn-outline-secondary" onClick={batalKelas}>Batal</button>}
                </div>
            </form>

            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead>
                        <tr><th>Nama kelas</th><th>Jurusan</th><th>Tahun pelajaran</th><th>Aksi</th></tr>
                    </thead>
                    <tbody>
                        {classrooms.map((c) => (
                            <tr key={c.id}>
                                <td>{c.name}</td>
                                <td>{majors.find((m) => m.id === c.major_id)?.name}</td>
                                <td>{c.academic_year}</td>
                                <td className="text-nowrap">
                                    <button className="btn btn-sm btn-outline-primary me-2"
                                        onClick={() => { setKelasId(c.id); setKelas({ major_id: c.major_id, name: c.name, academic_year: c.academic_year }) }}>Ubah</button>
                                    <button className="btn btn-sm btn-outline-danger"
                                        onClick={() => hapus(`/classrooms/${c.id}`, `Kelas ${c.name}`)}>Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}