import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../api";

export default function RoleRoute({ roles }) {
    const [role, setRole] = useState(null)
    const [error, setError] = useState(false)

    useEffect(() => {
        api.get('/me')
            .then((res) => setRole(res.data.data.role))
            .catch(() => setError(true))
    }, [])

    if (error) return <div className="container mt-4"><div className="alert alert-danger">Gagal memeriksa hak akses</div></div>
    if (!role) return <div className="container mt-4">Memuat...</div>

    return roles.includes(role) ? <Outlet></Outlet> : <Navigate to={'/dashboard'} replace></Navigate>
}