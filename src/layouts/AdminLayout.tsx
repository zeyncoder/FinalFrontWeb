import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Home, Mail, Users, Star, Settings } from 'lucide-react';
import { useState } from 'react';
import { logout } from '../api/authService';

const AdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    return (
        <div className="flex h-screen overflow-hidden bg-gray-100">
            {/* Sidebar */}
            <div className={`${sidebarOpen ? 'w-72' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col shadow-sm`}>

                {/* Logo */}
                <div className="h-16 border-b border-gray-200 flex items-center px-6">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold text-2xl">W</span>
                        </div>
                        {sidebarOpen && <span className="font-bold text-2xl text-gray-900">WebOnly</span>}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    <a href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition-all">
                        <Home size={22} />
                        {sidebarOpen && <span>Dashboard</span>}
                    </a>

                    <a href="/admin/requests" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition-all">
                        <Mail size={22} />
                        {sidebarOpen && <span>Sorğular</span>}
                    </a>

                    <a href="/admin/demo-requests" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition-all">
                        <Users size={22} />
                        {sidebarOpen && <span>Demo Sorğuları</span>}
                    </a>

                    <a href="/admin/features" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition-all">
                        <Star size={22} />
                        {sidebarOpen && <span>Features</span>}
                    </a>

                    <a href="/admin/solutions" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition-all">
                        <Settings size={22} />
                        {sidebarOpen && <span>Solutions</span>}
                    </a>

                    <a href="/admin/testimonials" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium transition-all">
                        💬 Testimonials
                    </a>
                </nav>
                {/* Logout */}
                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-2xl font-medium transition-colors"
                    >
                        <LogOut size={22} />
                        {sidebarOpen && <span>Çıxış et</span>}
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shadow-sm">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <Menu size={24} />
                    </button>

                    <div className="font-semibold text-gray-700">WebOnly Admin Panel</div>

                    <div className="flex items-center gap-3">
                        <div className="text-sm text-gray-500">admin@webonly.com</div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-auto p-8 bg-gray-50">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;