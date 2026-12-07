import "../css/app.css";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import GuestRoute from "@/components/GuestRoute";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import ProfilePage from "@/pages/profile/ProfilePage";
import Settings from "@/pages/settings/Settings";
import NotesPage from "@/pages/notes/NotesPage";

const container = document.getElementById("app");

if (container === null) {
    throw new Error("Root element #app not found");
}

createRoot(container).render(
    <BrowserRouter>
        <AuthProvider>
            <Routes>
                <Route element={<GuestRoute />}>
                    <Route path="/login" element={<Login />} />
                </Route>
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/notes" element={<NotesPage />} />
                </Route>
                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />
            </Routes>
        </AuthProvider>
    </BrowserRouter>,
);
