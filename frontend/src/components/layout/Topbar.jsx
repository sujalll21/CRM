import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useReminders } from '../../context/ReminderContext';
import { Bell, Menu, X } from 'lucide-react';

export default function Topbar({ title, onMobileMenuToggle }) {
    const { user } = useAuth();
    const { reminders, unreadCount, markDismissed } = useReminders();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const pendingReminders = reminders
        .filter(r => r["Status (Pending/Dismissed/Completed)"] === 'Pending')
        .slice(0, 5);

    return (
        <header className="fixed top-0 right-0 left-0 md:left-64 h-16 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-gray-100 z-10 flex items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMobileMenuToggle}
                    className="md:hidden p-2 -ml-2 text-gray-600 hover:text-gray-900 rounded-lg bg-blue-100/50 hover:bg-blue-200/50 transition-smooth"
                >
                    <Menu size={24} />
                </button>
                <h1 className="text-xl font-bold text-gradient truncate">{title}</h1>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="p-2 text-gray-600 hover:text-gray-900 transition-smooth relative rounded-lg hover:bg-blue-100/50 focus:outline-none"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-red-600 text-[10px] font-bold text-white ring-2 ring-white">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-100 z-50 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-blue-50 to-purple-50">
                                <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                                <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{unreadCount} pending</span>
                            </div>
                            <div className="max-h-[60vh] overflow-y-auto">
                                {pendingReminders.length > 0 ? (
                                    pendingReminders.map(rem => (
                                        <div key={rem.ReminderID} className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 group transition-smooth">
                                            <div className="flex justify-between items-start gap-3">
                                                <div className="flex-1">
                                                    <p className="text-[11px] font-bold tracking-wider text-blue-600 mb-1 uppercase">
                                                        {rem["Type (FollowUp/Payment/Dispatch/CrossSell/GoogleReview/Reference/Quotation)"]}
                                                    </p>
                                                    <p className="text-sm text-gray-900 leading-snug">{rem.ReminderMessage}</p>
                                                    <p className="text-xs text-gray-500 mt-1.5 font-medium">
                                                        {new Date(rem.CreatedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => markDismissed(rem.ReminderID)}
                                                    className="text-gray-400 hover:text-red-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity rounded hover:bg-red-100"
                                                    title="Dismiss"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="px-4 py-8 text-center text-sm text-gray-500 flex flex-col items-center">
                                        <Bell size={32} className="text-gray-300 mb-2" />
                                        No pending reminders
                                    </div>
                                )}
                            </div>
                            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 text-center">
                                <a href="/reminders" className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wide transition-smooth">
                                    View all reminders
                                </a>
                            </div>
                        </div>
                    )}
                </div>

                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                    {getInitials(user?.FullName)}
                </div>
            </div>
        </header>
    );
}