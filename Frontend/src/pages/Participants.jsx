import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const kosong = { nisn: "", absen_no: "", name: "", classroom_id: "", package_id: "" };

export default function Participants() {
    const role = localStorage.getItem('role')
    const [participants, setParticipants] = useState([])
    const [status, setStatus] = useState({})
    const [classrooms, setClassrooms] = useState([])
    const [packages, setPackages] = useState([])
    const [classroomId, setClassroomId] = useState('')
    const [search, setSearch] = useState('')
    const [form, setForm] = useState(kosong)
    const [editId, setEditId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState('')
    const [reload, setReload] = useState(0)

    useEffect(() => {
        document.title = 'Peserta'
        Promise.all([api.get('/classrooms'), api.get('/packages')])
            .then(([kelas, paket]) => {
                setClassrooms(kelas.data.data)
                setPackages(paket.data.data)
            })
            .catch(() => setMessage('Gagal memuat data kelas dan paket'))
    }, [])

    useEffect(() => {
        let batal = false 

        async function load() {
            try {
                const [peserta, rekap] = await Promise.all([
                    api.get('/participants', { params: { classroom_id: classroomId, search } }),
                    api.get('/recap', { params: { classroom_id: classroomId } }),
                ])
                if (batal) return
                setParticipants(peserta.data.data)
                setStatus(Object.fromEntries(rekap.data.data.recap.map((r) => [r.participant.id, r])))
            } catch (err) {
                if (!batal) setMessage(err.response?.data?.message ?? 'Gagal memuat data peserta')
            } finally {
                if (!batal) setLoading(false)
            }
        }

        load()
        return () => { batal = true }
    }, [classroomId, search, reload])

    function onChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    function batalEdit() {
        setEditId(null)
        setForm(kosong)
    }

    function edit(p) {
        setEditId(p.id)
        setForm({ nisn: p.nisn, absen_no: p.absen_no, name: p.name, classroom_id: p.classroom_id, package_id: p.package_id })
    }

    async function kirim(request, sukses) {
        try {
            await request()
            setMessage(sukses)
            batalEdit()
            setReload(reload + 1)
        } catch (err) {
            const errors = err.response?.data?.errors
            setMessage(errors
                ? Object.values(errors).flat().join(' | ')
                : err.response?.data?.message ?? 'Terjadi kesalahan')
        }
    }

    function simpan(e) {
        e.preventDefault()
        kirim(() => editId ? api.put(`/participants/${editId}`, form) : api.post('/participants', form), 'Peserta disimpan')
    }

    function hapus(id) {
        if (window.confirm('Hapus peserta ini?')) {
            kirim(() => api.delete(`/participants/${id}`), 'Peserta dihapus')
        }
    }

    function labelStatus(id) {
        const r = status[id]
        if (!r) return '-'
        if (r.completion_status === 'SELESAI') return r.final_conclusion.replace('_', ' ')
        return r.penilai_1 || r.penilai_2 ? 'Sedang dinilai' : 'Belum dinilai'
    }

    if (loading) return <div className="container mt-4">Memuat...</div>

    const adaAksi = role === 'ASSESSOR' || role === 'KURIKULUM'

    return (
        <div className="container mt-4 mb-5">
            <h3 className="mb-3">Daftar Peserta UKK</h3>
            {message && <div className="alert alert-info">{message}</div>}

            {role === 'KURIKULUM' && (
                <form className="card card-body mb-3" onSubmit={simpan}>
                    <h5>{editId ? 'Ubah peserta' : 'Tambah peserta'}</h5>
                    <div className="row g-2">
                        <div className="col-md-3">
                            <input className="form-control" name="nisn" placeholder="NISN" value={form.nisn} onChange={onChange} required />
                        </div>
                        <div className="col-md-2">
                            <input type="number" min="1" className="form-control" name="absen_no" placeholder="No. absen" value={form.absen_no} onChange={onChange} required />
                        </div>
                        <div className="col-md-7">
                            <input className="form-control" name="name" placeholder="Nama" value={form.name} onChange={onChange} required />
                        </div>
                        <div className="col-md-4">
                            <select className="form-select" name="classroom_id" value={form.classroom_id} onChange={onChange} required>
                                <option value="">Pilih kelas</option>
                                {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="col-md-5">
                            <select className="form-select" name="package_id" value={form.package_id} onChange={onChange} required>
                                <option value="">Pilih paket</option>
                                {packages.map((p) => <option key={p.id} value={p.id}>{p.package_code} - {p.task_title}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <button className="btn btn-primary me-2">Simpan</button>
                            {editId && <button type="button" className="btn btn-outline-secondary" onClick={batalEdit}>Batal</button>}
                        </div>
                    </div>
                </form>
            )}

            <div className="row g-2 mb-3">
                <div className="col-md-3">
                    <select className="form-select" value={classroomId} onChange={(e) => setClassroomId(e.target.value)}>
                        <option value="">Semua kelas</option>
                        {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div className="col-md-5">
                    <input className="form-control" placeholder="Cari nama atau NISN" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
            </div>

            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>No. Absen</th><th>NISN</th><th>Nama</th><th>Kelas</th><th>Status penilaian</th>
                            {adaAksi && <th>Aksi</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {participants.map((p) => (
                            <tr key={p.id}>
                                <td>{p.absen_no}</td>
                                <td>{p.nisn}</td>
                                <td>{p.name}</td>
                                <td>{p.classroom?.name}</td>
                                <td>{labelStatus(p.id)}</td>
                                {role === 'ASSESSOR' && (
                                    <td><Link className="btn btn-sm btn-primary" to={`/assess/${p.id}`}>Nilai</Link></td>
                                )}
                                {role === 'KURIKULUM' && (
                                    <td className="text-nowrap">
                                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => edit(p)}>Ubah</button>
                                        <button className="btn btn-sm btn-outline-danger" onClick={() => hapus(p.id)}>Hapus</button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {participants.length === 0 && (
                            <tr><td colSpan={6} className="text-center text-muted">Peserta tidak ditemukan.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}