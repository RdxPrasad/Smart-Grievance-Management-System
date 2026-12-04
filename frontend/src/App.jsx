import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/student" element={<div className="p-8 text-2xl font-bold">🎓 Student Dashboard (Coming Next!)</div>} />
        <Route path="/staff" element={<div className="p-8 text-2xl font-bold">🛠️ Staff Dashboard (Coming Next!)</div>} />
        <Route path="/admin" element={<div className="p-8 text-2xl font-bold">⚙️ Admin Dashboard (Coming Next!)</div>} />
      </Routes>
    </BrowserRouter>
  );
}