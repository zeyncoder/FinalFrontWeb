import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import Requests from './pages/admin/Requests';
import DemoRequests from './pages/admin/DemoRequests';
import SolutionsAdmin from './pages/admin/SolutionsAdmin';
import FeaturesAdmin from './pages/admin/FeaturesAdmin';
import TestimonialsAdmin from './pages/admin/TestimonialsAdmin';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/public/Home';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});

// Auth guard — hər render-də yoxla
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const isAuthenticated = !!localStorage.getItem('accessToken');
    return isAuthenticated ? <>{children}</> : <Navigate to="/admin/login" replace />;
};

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Router>
                <Routes>
                    {/* Public Landing Page */}
                    <Route path="/" element={<Home />} />

                    {/* Admin Login */}
                    <Route path="/admin/login" element={<Login />} />

                    {/* Protected Admin Routes */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute>
                                <AdminLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<Navigate to="dashboard" replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="requests" element={<Requests />} />
                        <Route path="demo-requests" element={<DemoRequests />} />
                        <Route path="solutions" element={<SolutionsAdmin />} />
                        <Route path="features" element={<FeaturesAdmin />} />
                        <Route path="testimonials" element={<TestimonialsAdmin />} />
                    </Route>

                    {/* 404 */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
            <Toaster position="top-right" />
        </QueryClientProvider>
    );
}

export default App;
