import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function Login() {
    const [form, setForm] = useState({username: '', password: ''})
    const [error, setError] = useState('')
    const [loading, setLoading] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        document.title = 'Login'
    }, [])

    const onChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value})
    }

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('')
        setLoading(true)
        try {
            const res = await api.post('/login', form)
            const token = res.data.data.token
            const name = res.data.data.name
            const role = res.data.data.role
            localStorage.setItem('token', token)
            localStorage.setItem('name', name)
            localStorage.setItem('role', role)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.message ?? 'Server tidak dapat terhubung')
        }

        setLoading(false)
    }

    return (
        <>
        <div className="container min-vh-100 d-flex justify-content-center align-items-center" style={{maxWidth: 380}}>
            <form action="" className="card card-body shadow-sm flex-grow-0 w-100 p-4" onSubmit={onSubmit}>
                <h1 className="text-center mb-1">SIMUKK</h1>
                <p className="text-muted text-center mb-4">Penilaian Uji Kompetensi Keahlian</p>

                <label htmlFor="username" className="form-label">Username</label>
                <input type="text" name="username" className="form-control mb-3" value={form.username} onChange={onChange} required/>

                <label htmlFor="password" className="form-label">Password</label>
                <input type="password" name="password" className="form-control mb-3" value={form.password} onChange={onChange} required/>

                {error && <div className="alert alert-danger">{error}</div>}

                <button className="btn btn-primary w-100" disabled={loading}>{loading ? 'Memprose...' : 'Masuk'}</button>
            </form>
        </div>
        </>
    )
}