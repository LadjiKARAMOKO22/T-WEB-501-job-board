import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import ProtectedRoute from "./router/ProtectedRoute.jsx";

// Pages publiques
import OfferDetailPage from "./pages/Jobs/OfferDetailPage.jsx";
import Home from "./pages/Home/Home.jsx";
import JobsPage from "./pages/Jobs/JobsPage.jsx";
import LoginPage from "./pages/Auth/LoginPage.jsx";
import RegisterPage from "./pages/Auth/RegisterPage.jsx";
import NotFoundPage from "./pages/Errors/NotFoundPage.jsx";
import UnauthorizedPage from "./pages/Errors/UnauthorizedPage.jsx";
import CityOffersPage from "./pages/Jobs/CityOffersPage.jsx";

// Pages protégées
import AdminPage from "./pages/Admin/AdminPage.jsx";
import AdminUserPage from "./pages/Admin/AdminUserPage.jsx";
import ProfilePage from "./pages/Profile/ProfilePage";
import RecruiterPage from "./pages/Recruiter/RecruiterPage";

export default function App() {
  return (
    <Routes>
      {/* Routes publiques (avec le layout commun) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/villes/:city" element={<CityOffersPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/offers/:id" element={<OfferDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Routes protégées (utilisateurs connectés) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Espace recruteur (RECRUITER uniquement) */}
      <Route element={<ProtectedRoute allowedRoles={["RECRUITER"]} />}>
        <Route element={<MainLayout />}>
          <Route path="/recruiter" element={<RecruiterPage />} />
        </Route>
      </Route>

      {/* Routes réservées aux ADMIN (sans layout commun, design propre) */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/users/:id" element={<AdminUserPage />} />
      </Route>
    </Routes>
  );
}
