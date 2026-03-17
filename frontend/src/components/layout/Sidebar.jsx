import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useReminders } from '../../context/ReminderContext';
import { LayoutDashboard, Users, Building2, FileText, ShoppingCart, CreditCard, Bell, Settings, UserCog, LogOut, X, Package } from 'lucide-react';

export default function Sidebar({ isMobileMenuOpen, closeMobileMenu }) {
    const { user, isAdmin, isManager, isStaff, logout } = useAuth();
    const { unreadCount } = useReminders();

    const baseItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Admin', 'Manager', 'Staff', 'User'] },
        { name: 'Leads', path: '/leads', icon: Users, roles: ['Admin', 'Manager', 'Staff'] },
        { name: 'Customers', path: '/customers', icon: Building2, roles: ['Admin', 'Manager', 'Staff'] },
        { name: 'Calendar', path: '/calendar', icon: FileText, roles: ['Admin', 'Manager', 'Staff'] },
        { name: 'Orders', path: '/orders', icon: ShoppingCart, roles: ['Admin', 'Manager', 'Staff'] },
        { name: 'Payments', path: '/payments', icon: CreditCard, roles: ['Admin'] },
        { name: 'Reminders', path: '/reminders', icon: Bell, roles: ['Admin', 'Manager', 'Staff', 'User'], badge: unreadCount },
        { name: 'Settings', path: '/settings', icon: Settings, roles: ['Admin'] },
        { name: 'Users', path: '/users', icon: UserCog, roles: ['Admin'] },
        { name: 'Products', path: '/products', icon: Package, roles: ['Admin'] }
    ];

    // Filter items based on user role
    const navItems = baseItems.filter(item => item.roles.includes(user?.Role));

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const activeClass = "bg-blue-50 text-blue-700 border-l-4 border-blue-500 font-semibold";
    const inactiveClass = "text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-smooth";

    const sidebarContent = (
        <div className="flex flex-col h-full bg-white border-r border-gray-100 w-64">
            <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100 shrink-0 bg-gradient-to-r from-blue-50 to-purple-50">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm">CRM</div>
                    <span className="text-lg font-bold text-gradient whitespace-nowrap">CRM System</span>
                </div>
                {closeMobileMenu && (
                    <button onClick={closeMobileMenu} className="md:hidden text-gray-400 hover:text-gray-600 transition-smooth">
                        <X size={24} />
                    </button>
                )}
            </div>

            <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        onClick={closeMobileMenu}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-smooth font-medium text-sm ${isActive ? activeClass : inactiveClass
                            }`
                        }
                    >
                        <item.icon size={20} className="shrink-0" />
                        <span className="truncate">{item.name}</span>
                        {item.badge > 0 && (
                            <span className="ml-auto bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shrink-0">
                                {item.badge > 99 ? '99+' : item.badge}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-100 shrink-0">
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4 flex items-center flex-row mb-4 border border-blue-100">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 text-white font-bold shrink-0">
                        {getInitials(user?.FullName)}
                    </div>
                    <div className="ml-3 overflow-hidden">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.FullName || 'User'}</p>
                        <p className="text-xs text-gray-600 truncate pb-0.5">
                            <span className="px-2 py-1 bg-blue-100 rounded-full text-[10px] uppercase font-semibold text-blue-700">{user?.Role || 'Staff'}</span>
                        </p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="flex items-center justify-center w-full gap-2 px-4 py-2.5 text-sm text-white bg-gradient-to-r from-red-500 to-red-600 hover:shadow-md transition-all rounded-lg font-medium"
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <>
            <div className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-white z-20 border-r border-gray-100">
                {sidebarContent}
            </div>

            {/* Mobile Overlay */}
            <div
                className={`md:hidden fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
                onClick={closeMobileMenu}
            />

            {/* Mobile Sidebar */}
            <div
                className={`md:hidden fixed inset-y-0 left-0 flex w-64 z-50 transform transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
                onClick={e => e.stopPropagation()}
            >
                {sidebarContent}
            </div>
        </>
    );
}