import { Outlet, Navigate, Link } from "react-router-dom";
import useAuthStore from "../store/authStore";
import { LogOut, LayoutDashboard, Settings, FileTerminal } from "lucide-react";

const DashboardLayout = () => {
  const { user, isAuthenticated, logout } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-50/50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <FileTerminal className="w-6 h-6 text-indigo-600 mr-2" />
          <span className="text-xl font-bold text-gray-900 tracking-tight">SaaS Logger</span>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          <Link to="/dashboard" className="flex items-center px-4 py-3 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-xl transition-colors">
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Dashboard
          </Link>
          <Link to="/applications" className="flex items-center px-4 py-3 text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-gray-50 rounded-xl transition-colors">
            <Settings className="w-5 h-5 mr-3" />
            Applications
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-900">{user?.username}</span>
              <span className="text-xs text-gray-500 truncate w-32">{user?.email}</span>
            </div>
            <button onClick={logout} className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 md:hidden">
          <div className="flex items-center">
             <FileTerminal className="w-6 h-6 text-indigo-600 mr-2" />
             <span className="text-xl font-bold text-gray-900 tracking-tight">SaaS Logger</span>
          </div>
          <button onClick={logout} className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </header>
        <div className="flex-1 overflow-auto p-6 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
