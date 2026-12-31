import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
    useEffect(() => {
        document.title = 'Halaman tidak ditemukan'
    }, [])

    return (
        <div className="container min-vh-100 d-flex flex-column justify-content-center align-items-center text-center">
            <h1 className="display-1 fw-bold">404</h1>
            <p className="text-muted mb-4">Halaman yang kamu cari tidak ditemukan.</p>
            <Link className="btn btn-primary" to="/dashboard">Kembali ke Dashboard</Link>
        </div>
    )
}