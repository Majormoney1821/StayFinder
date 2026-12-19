import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import LandingPage from "./pages/LandingPage"
import DemoAuthPage from "./features/auth/DemoAuthPage"
import DashboardHome from "./features/dashboard/DashboardHome"

function RequireDemoSession({ children }) {
  const session = localStorage.getItem("stayfinderSession")
  return session ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<DemoAuthPage mode="login" />} />
        <Route path="/signup" element={<DemoAuthPage mode="signup" />} />
        <Route
          path="/dashboard"
          element={
            <RequireDemoSession>
              <DashboardHome />
            </RequireDemoSession>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}