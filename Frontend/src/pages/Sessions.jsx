import { useEffect, useState } from "react";
import api from "../api";

const initialForm = {
    session_name: "",
    classroom_id: "",
    package_id: "",
    internal_assessor_id: "",
    external_assessor_id: "",
    start_date: "",
    end_date: "",
    external_present: true,
    absen_from: 1,
    absen_to: 10,
};

export default function Sessions() {
    const role = localStorage.getItem("role");

    const [sessions, setSessions] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    const [packages, setPackages] = useState([]);
    const [assessors, setAssessors] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        async function loadData() {
            try {
                const [sessionRes, classRes, packageRes] =
                    await Promise.all([
                        api.get("/sessions"),
                        api.get("/classrooms"),
                        api.get("/packages"),
                    ]);

                setSessions(sessionRes.data.data);
                setClassrooms(classRes.data.data);
                setPackages(packageRes.data.data);

                // hanya Kaprodi yang boleh mengambil daftar penguji
                if (role === "KAPRODI") {
                    setAssessors((await api.get("/assessors")).data.data);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Gagal memuat data sesi."
                );
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [role]);

    function onChange(e) {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    async function onSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        setFailed(false);

        try {
            await api.post("/sessions", {
                ...form,
                classroom_id: Number(form.classroom_id),
                package_id: Number(form.package_id),
                internal_assessor_id: Number(form.internal_assessor_id),
                external_assessor_id: Number(form.external_assessor_id),
                absen_from: Number(form.absen_from),
                absen_to: Number(form.absen_to),
            });
        } catch (err) {
            const errors = err.response?.data?.errors;

            setFailed(true);

            if (errors) {
                setMessage(Object.values(errors).flat().join(" | "));
            } else {
                setMessage(
                    err.response?.data?.message || "Gagal membuat sesi."
                );
            }
            setSaving(false);
            return;
        }

        setMessage("Sesi berhasil dibuat.");
        setShowForm(false);
        setForm(initialForm);

        try {
            const res = await api.get("/sessions");
            setSessions(res.data.data);
        } catch {
            setFailed(true);
            setMessage(
                "Sesi berhasil dibuat, tetapi tabel gagal dimuat ulang."
            );
        } finally {
            setSaving(false);
        }
    }

    async function approve(id, status) {
        setMessage('')
        setFailed(false)

        try {
            await api.put(`/sessions/${id}/validate`, { approval_status: status })
            const res = await api.get('/sessions')
            setSessions(res.data.data)
            setMessage('Status sesi diperbarui.')
        } catch (err) {
            setFailed(true)
            setMessage(err.response?.data?.message || 'Gagal memperbarui status')
        }
    }

    if (loading) return <div className="container mt-4">Memuat...</div>;

    if (error) {
        return (
            <div className="container mt-4">
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <h3 className="mb-0">Manajemen Sesi UKK</h3>

                {role === "KAPRODI" && (
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                            setShowForm(!showForm);
                            setMessage("");
                        }}
                    >
                        {showForm ? "Tutup Form" : "+ Buat Sesi"}
                    </button>
                )}
            </div>

            <p className="text-muted">
                Daftar jadwal dan status validasi sesi ujian.
            </p>

            {message && (
                <div className={`alert ${failed ? "alert-danger" : "alert-success"}`}>
                    {message}
                </div>
            )}

            {role === "KAPRODI" && showForm && (
                <div className="card border-0 shadow-sm p-4 mb-4">
                    <h5 className="mb-3">Buat Sesi UKK</h5>

                    <form onSubmit={onSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">Nama sesi</label>
                                <input
                                    className="form-control"
                                    name="session_name"
                                    value={form.session_name}
                                    onChange={onChange}
                                    required
                                />
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Kelas</label>
                                <select
                                    className="form-select"
                                    name="classroom_id"
                                    value={form.classroom_id}
                                    onChange={onChange}
                                    required
                                >
                                    <option value="">Pilih kelas</option>
                                    {classrooms.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Paket UKK</label>
                                <select
                                    className="form-select"
                                    name="package_id"
                                    value={form.package_id}
                                    onChange={onChange}
                                    required
                                >
                                    <option value="">Pilih paket</option>
                                    {packages.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.package_code}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {[
                                ["internal_assessor_id", "Penguji internal", "INTERNAL"],
                                ["external_assessor_id", "Penguji eksternal", "EXTERNAL"],
                            ].map(([name, label, type]) => (
                                <div className="col-md-6" key={name}>
                                    <label className="form-label">{label}</label>
                                    <select
                                        className="form-select"
                                        name={name}
                                        value={form[name]}
                                        onChange={onChange}
                                        required
                                    >
                                        <option value="">Pilih penguji</option>
                                        {assessors.filter((a) => a.assessor_type === type).map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ))}

                            {[
                                ["start_date", "Tanggal mulai", "date"],
                                ["end_date", "Tanggal selesai", "date"],
                                ["absen_from", "Absen dari", "number"],
                                ["absen_to", "Absen sampai", "number"],
                            ].map(([name, label, type]) => (
                                <div className="col-md-3" key={name}>
                                    <label className="form-label">{label}</label>
                                    <input
                                        className="form-control"
                                        name={name}
                                        type={type}
                                        min={
                                            name === "end_date"
                                                ? form.start_date
                                                : type === "number"
                                                ? 1
                                                : undefined
                                        }
                                        value={form[name]}
                                        onChange={onChange}
                                        required
                                    />
                                </div>
                            ))}

                            <div className="col-12">
                                <label className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        name="external_present"
                                        checked={form.external_present}
                                        onChange={onChange}
                                    />
                                    <span className="form-check-label">
                                        Penguji eksternal hadir
                                    </span>
                                </label>
                            </div>

                            <div className="col-12">
                                <button
                                    className="btn btn-primary"
                                    disabled={saving}
                                >
                                    {saving ? "Menyimpan..." : "Buat sesi"}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>Nama Sesi</th>
                            <th>Mulai</th>
                            <th>Selesai</th>
                            <th>Peserta</th>
                            <th>Status</th>
                            { role === 'KURIKULUM' && <th>Aksi</th> }
                        </tr>
                    </thead>

                    <tbody>
                        {sessions.map((s) => (
                            <tr key={s.id}>
                                <td>{s.session_name}</td>
                                <td>{s.start_date?.slice(0, 10)}</td>
                                <td>{s.end_date?.slice(0, 10)}</td>
                                <td>{s.participants?.length ?? 0}</td>
                                <td>
                                    <span className={`badge ${
                                        s.approval_status === "VALIDATED" ? "bg-success"
                                        : s.approval_status === "REJECTED" ? "bg-danger"
                                        : "bg-warning text-dark"
                                    }`}>
                                        {s.approval_status}
                                    </span>
                                </td>
                                {role === 'KURIKULUM' && (
                                    <td className="text-nowrap">
                                        {s.approval_status === 'PENDING_VALIDATION' && (
                                            <>
                                                <button className="btn btn-sm btn-success me-2" onClick={() => approve(s.id, 'VALIDATED')}>Validasi</button>

                                                <button className="btn btn-sm btn-outline-danger" onClick={() => approve(s.id, 'REJECTED')}>Tolak</button>
                                            </>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}

                        {sessions.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center text-muted">
                                    Belum ada sesi ujian.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}