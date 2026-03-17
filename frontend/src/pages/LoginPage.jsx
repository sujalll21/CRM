import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiCall } from '../api/apiService';
import { Eye, EyeOff, ShieldAlert, KeyRound, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
    const { user, login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // If already logged in, shunt to dashboard
    useEffect(() => {
        if (user) {
            navigate('/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) return setError("Please fill in both fields");

        setLoading(true);
        setError(null);
        try {
            const userData = await login(email, password);
            toast.success(`Welcome back, ${userData.FullName}!`);
            // login() implicitly sets state and pushes us forward, but we navigate anyway
            navigate('/dashboard', { replace: true });
        } catch (err) {
            console.error(err);
            setError(err.message || "Network or Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
            {/* Premium glass card */}
            <div className="w-full max-w-md animate-in zoom-in-95 duration-500">
                <div className="card-gradient p-8 border border-blue-100/50">
                    {/* Decorative gradient header */}
                    <div className="h-1 bg-gradient-to-r from-blue-400 to-purple-400 -m-8 mb-8 rounded-t-lg"></div>

                    <div className="flex flex-col items-center mb-8">
                        <div className="mb-4 p-3 rounded-full bg-blue-100">
                            <KeyRound size={32} className="text-blue-600" />
                        </div>
                        <h1 className="text-3xl font-bold text-gradient">CRM System</h1>
                        <p className="text-sm text-gray-600 mt-2 font-medium">Business Pipeline Management</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-2 pl-1 uppercase tracking-wider">Email Address</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 text-gray-900 text-sm font-medium rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-smooth"
                                placeholder="admin@company.com"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-2 pl-1 uppercase tracking-wider">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full pl-4 pr-12 py-3 bg-white border border-gray-200 text-gray-900 text-sm font-medium rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-smooth"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-700 transition-smooth focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 animate-in slide-in-from-top-1">
                                <ShieldAlert size={16} className="text-red-600 shrink-0 mt-0.5" />
                                <p className="text-xs font-bold text-red-700 leading-snug">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 py-3 px-5 btn-premium group relative overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Authenticating...
                                    </>
                                ) : (
                                    <>
                                        <KeyRound size={18} className="group-hover:rotate-12 transition-transform" /> Secure Login
                                    </>
                                )}
                            </span>
                        </button>

                    </form>

                    <div className="mt-8 text-center border-t border-gray-200 pt-6">
                        <p className="text-xs text-gray-600 font-medium">🔒 Protected by 256-bit SHA Vaulting</p>
                    </div>

                </div>
            </div>
        </div>
    );
}