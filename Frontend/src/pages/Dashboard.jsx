import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
    const [data, setData] = useState(null) 
    const [error, setError] = useState('')
    // const navigate = useNavigate()
    const name = localStorage.getItem('name')

    useEffect(() => {
        async function load() {
            try {
                const packages = await api.get('/packages')
                const sessions = await api.get('/sessions')
                const recap = await api.get('/recap')
    
                setData({
                    packages: packages.data.data,
                    sessions: sessions.data.data,
                    recap: recap.data.data,
                })
            } catch {
                setError('Data gagal dimuat')
            }
        }

        load()
    }, [])

    if (error) {
        return <div className="container mt-4"><div className="alert alert-danger">{error}</div></div>
    }
    if (!data) {
        return <div className="container mt-4">Memuat...</div>
    }

    const paketAktif = data.packages.filter((p) => p.is_active).length
    const menunggu = data.sessions.filter((s) => s.approval_status === 'PENDING_VALIDATION').length

    const kelas = {}
    data.recap.recap.forEach((row) => {
        const nama = row.participant.class_name;
        

        if (!kelas[nama]) {
            kelas[nama] = { total: 0, selesai: 0 }
        }
        kelas[nama].total++
        if (row.completion_status === 'SELESAI') {
            kelas[nama].selesai++
        }
    })

    const ringkasan = [
        ['Paket aktif', paketAktif],
        ['Sesi menunggu validasi', menunggu],
        ['Peserta remedial', data.recap.summary.remedial],
    ]

    return (
        <>
            <div className="container mt-4">
                <h3 className="mb-4">Halo, {name}</h3>

                <div className="row mb-4 g-3">
                    {ringkasan.map(([judul, angka]) => (
                        <div className="col-md-4" key={judul}>
                            <div className="card card-body">
                                <div className="text-muted">{judul}</div>
                                <div className="fs-2">{angka}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="card shadow-sm">
                    <div className="card-header bg-white fw-semibold">Progres penilaian</div>
                    <div className="card-body">
                        {Object.entries(kelas).map(([nama, k]) => (
                            <div className="mb-3" key={nama}>
                                <div className="d-flex justify-content-between mb-1">
                                    <span>{nama}</span>
                                    <span className="text-muted">{k.selesai} dari {k.total} peserta</span>
                                </div>
                                <div className="progress">
                                    <div className="progress-bar" style={{ width: `${(k.selesai / k.total) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    )
}