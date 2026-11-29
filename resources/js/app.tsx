import '../css/app.css';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Button } from '@/components/ui/button';
import Login from '@/pages/Login';

function Dashboard() {
    const { user, logout } = useAuth();

    return (
        <div className="space-y-4 p-6">
            <p>Welcome, {user?.name}</p>
            <Button onClick={logout}>Logout</Button>
        </div>
    );
}

const container = document.getElementById('app');

if (container === null) {
    throw new Error('Root element #app not found');
}

createRoot(container).render(
    <BrowserRouter>
        <AuthProvider>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<Dashboard />} />
                </Route>
            </Routes>
        </AuthProvider>
    </BrowserRouter>,
);
