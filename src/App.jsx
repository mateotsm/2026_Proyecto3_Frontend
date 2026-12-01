import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AuthProvider from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import Asistencias from "./pages/Asistencias";
import Dashboard from "./pages/Dashboard";
import Ejercicios from "./pages/Ejercicios";
import Entrenamiento from "./pages/Entrenamiento";
import Login from "./pages/Login";
import Personas from "./pages/Personas";
import Progreso from "./pages/Progreso";
import Registro from "./pages/Registro";
import Rutinas from "./pages/Rutinas";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />

              <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
                <Route path="/personas" element={<Personas />} />
                <Route path="/ejercicios" element={<Ejercicios />} />
                <Route path="/rutinas" element={<Rutinas />} />
                <Route path="/asistencias" element={<Asistencias />} />
              </Route>

              <Route element={<ProtectedRoute roles={["CLIENTE"]} />}>
                <Route path="/entrenamiento" element={<Entrenamiento />} />
                <Route path="/progreso" element={<Progreso />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
