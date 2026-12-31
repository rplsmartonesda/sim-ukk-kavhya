// import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import './App.css'

import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import RoleRoute from "./Role/RoleRoute";
import Login from "./pages/Auth/Login";
import Layout from "./elements/Layout";
import Dashboard from "./pages/Dashboard";
import Packages from "./pages/Packages";
import PackageDetail from "./pages/PackageDetail";
import Participants from "./pages/Participants";
import Sessions from "./pages/Sessions";
import Assess from "./pages/Assess";
import Recap from "./pages/Recap";
import Print from "./pages/Print";
import Master from "./pages/Master";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route element={<GuestRoute></GuestRoute>}>
        <Route path="/login" element={<Login></Login>}></Route>
      </Route>

      <Route element={<ProtectedRoute></ProtectedRoute>}>
        <Route element={<Layout></Layout>}>
          <Route path="/dashboard" element={<Dashboard></Dashboard>}></Route>

          <Route path="/participants" element={<Participants></Participants>}></Route>
          <Route path="/recap" element={<Recap />} />
          <Route path="/assessments/:id/print" element={<Print />} />

          <Route element={<RoleRoute roles={['KURIKULUM']} />}>
            <Route path="/packages" element={<Packages></Packages>}></Route>
            <Route path="/packages/:id" element={<PackageDetail></PackageDetail>}></Route>
            <Route path="/master" element={<Master />} />
          </Route>

          <Route element={<RoleRoute roles={['KURIKULUM', 'KAPRODI']} />}>
            <Route path="/sessions" element={<Sessions></Sessions>}></Route>
          </Route>

          <Route element={<RoleRoute roles={['ASSESSOR']} />}>
            <Route path="/assess/:participantId" element={<Assess></Assess>}></Route>
          </Route>

          <Route element={<RoleRoute roles={['KAPRODI']} />}>
            <Route path="/remedials" element={<Recap />} />
          </Route>
        </Route>
      </Route>
      
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App