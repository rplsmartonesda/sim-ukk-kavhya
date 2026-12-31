import { NavLink, Outlet, useNavigate } from "react-router-dom";
import api from "../api";

export default function Layout() {
    const navigate = useNavigate()
    const role = localStorage.getItem('role')

    async function logout() {
        await api.post('/logout')
        localStorage.clear()
        navigate('/login')
    }

    return (
        <>
        <nav className="navbar navbar-dark bg-dark d-print-none">
            <div className="container justify-content-start gap-3 flex-wrap">
                <span className="navbar-brand">SIMUKK</span>

                <div className="navbar-nav flex-row flex-wrap gap-2 me-auto">
                    <NavLink className="nav-link" to={'/dashboard'}>Dashboard</NavLink>
                    {role === 'KURIKULUM' && <NavLink className="nav-link" to={'/packages'}>Paket</NavLink>}
                    {(role === 'KURIKULUM' || role === 'KAPRODI') && <NavLink className="nav-link" to={'/sessions'}>Sesi</NavLink>}
                    <NavLink className="nav-link" to={'/participants'}>Peserta</NavLink>
                    <NavLink className="nav-link" to={'/recap'}>Rekap</NavLink>
                    {role === 'KAPRODI' && <NavLink className="nav-link" to={'/remedials'}>Remedial</NavLink>}
                    {role === 'KURIKULUM' && <NavLink className="nav-link" to={'/master'}>Master</NavLink>}
                </div>

                <button className="btn btn-outline-light btn-sm" onClick={logout}>Keluar</button>
            </div>
        </nav>

        <Outlet></Outlet>
        </>
    )
}