import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  FileText,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react';

const menuItems = [
  { path: '/dashboard', label: '仪表板', icon: LayoutDashboard },
  { path: '/suppliers', label: '供应商管理', icon: Building2 },
  { path: '/contracts', label: '合同管理', icon: FileText },
];

export default function SidebarLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="flex h-screen bg-slate-50">
      <aside
        className={`${
          collapsed ? 'w-20' : 'w-64'
        } bg-primary-800 text-white transition-all duration-300 flex flex-col relative shadow-xl`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-primary-700">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary-800" />
              </div>
              <span className="font-bold text-lg">供应商管理</span>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center mx-auto">
              <Building2 className="w-5 h-5 text-primary-800" />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-lg hover:bg-primary-700 transition-colors"
          >
            {collapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 py-4 px-2 space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-white/15 text-white font-medium shadow-inner'
                    : 'text-primary-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-primary-700">
          <div
            className={`flex items-center gap-3 p-2 rounded-lg hover:bg-primary-700 cursor-pointer transition-colors`}
          >
            <div className="w-9 h-9 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-semibold">管</span>
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">管理员</p>
                <p className="text-xs text-primary-200 truncate">admin@company.com</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
          <div>
            <h1 className="text-lg font-semibold text-gray-800">
              供应商资质与合同到期管理系统
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-primary-800">管</span>
              </div>
              <span className="text-sm font-medium text-gray-700">管理员</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
