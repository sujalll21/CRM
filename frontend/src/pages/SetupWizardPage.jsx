import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Building2, Users, Lock, ArrowRight, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SetupWizardPage() {
    const { setupInitialConfig } = useAuth();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    // Step 1: Company Info
    const [companyName, setCompanyName] = useState('');
    const [companyWebsite, setCompanyWebsite] = useState('');
    
    // Step 2: Admin User
    const [adminName, setAdminName] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
    
    const handleStep1 = () => {
        if (!companyName.trim()) {
            toast.error('Company name is required');
            return;
        }
        setStep(2);
    };
    
    const handleStep2 = () => {
        if (!adminName.trim() || !adminEmail.trim() || !adminPassword.trim()) {
            toast.error('All fields are required');
            return;
        }
        if (adminPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        if (adminPassword !== adminConfirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        if (!adminEmail.includes('@')) {
            toast.error('Invalid email address');
            return;
        }
        setStep(3);
    };
    
    const handleFinishSetup = async () => {
        setLoading(true);
        try {
            await setupInitialConfig({
                companyName,
                companyWebsite,
                adminName,
                adminEmail,
                adminPassword
            });
            toast.success('Setup complete! You\'re logged in.');
            window.location.href = '/dashboard';
        } catch (error) {
            console.error('Setup error:', error);
            toast.error(error.message || 'Setup failed');
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
                        <Building2 size={40} className="text-blue-600" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to Your CRM</h1>
                    <p className="text-gray-600 text-lg">Let's set up your system in 3 easy steps</p>
                </div>

                {/* Progress Bar */}
                <div className="flex justify-between items-center mb-12">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center flex-1 last:flex-none">
                            <div className={`flex items-center justify-center w-12 h-12 rounded-full font-bold text-lg transition-all ${
                                step >= s 
                                    ? 'bg-blue-600 text-white' 
                                    : 'bg-gray-200 text-gray-600'
                            }`}>
                                {step > s ? <CheckCircle size={24} /> : s}
                            </div>
                            {s < 3 && (
                                <div className={`flex-1 h-1 mx-2 transition-all ${step > s ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Step Content */}
                <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                    
                    {/* Step 1: Company Info */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Company Information</h2>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Company Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={companyName}
                                            onChange={(e) => setCompanyName(e.target.value)}
                                            placeholder="e.g., Acme Corporation"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Website (Optional)
                                        </label>
                                        <input
                                            type="url"
                                            value={companyWebsite}
                                            onChange={(e) => setCompanyWebsite(e.target.value)}
                                            placeholder="https://example.com"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={handleStep1}
                                className="w-full py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                            >
                                Next <ArrowRight size={18} />
                            </button>
                        </div>
                    )}

                    {/* Step 2: Admin User */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Admin Account</h2>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={adminName}
                                            onChange={(e) => setAdminName(e.target.value)}
                                            placeholder="Your full name"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Email Address *
                                        </label>
                                        <input
                                            type="email"
                                            value={adminEmail}
                                            onChange={(e) => setAdminEmail(e.target.value)}
                                            placeholder="admin@company.com"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Password *
                                        </label>
                                        <input
                                            type="password"
                                            value={adminPassword}
                                            onChange={(e) => setAdminPassword(e.target.value)}
                                            placeholder="Min. 6 characters"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Confirm Password *
                                        </label>
                                        <input
                                            type="password"
                                            value={adminConfirmPassword}
                                            onChange={(e) => setAdminConfirmPassword(e.target.value)}
                                            placeholder="Re-enter password"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setStep(1)}
                                    className="flex-1 py-3 px-6 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleStep2}
                                    className="flex-1 py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                                >
                                    Review <ArrowRight size={18} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Review & Confirm */}
                    {step === 3 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Review Your Setup</h2>
                                <div className="space-y-4">
                                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                        <p className="text-sm text-gray-600 mb-1">Company Name</p>
                                        <p className="text-lg font-bold text-gray-900">{companyName}</p>
                                    </div>
                                    {companyWebsite && (
                                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                            <p className="text-sm text-gray-600 mb-1">Website</p>
                                            <p className="text-lg font-bold text-gray-900">{companyWebsite}</p>
                                        </div>
                                    )}
                                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                                        <p className="text-sm text-gray-600 mb-1">Admin Name</p>
                                        <p className="text-lg font-bold text-gray-900">{adminName}</p>
                                    </div>
                                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                                        <p className="text-sm text-gray-600 mb-1">Admin Email</p>
                                        <p className="text-lg font-bold text-gray-900">{adminEmail}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-blue-800">✓ You can change these settings later in the Settings page</p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setStep(2)}
                                    className="flex-1 py-3 px-6 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleFinishSetup}
                                    disabled={loading}
                                    className="flex-1 py-3 px-6 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={18} /> Complete Setup
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <p className="text-center text-gray-600 text-sm mt-6">
                    Your CRM is ready to manage your business pipeline
                </p>
            </div>
        </div>
    );
}
