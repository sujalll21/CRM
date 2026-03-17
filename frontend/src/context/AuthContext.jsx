import React, { createContext, useState, useEffect, useContext } from 'react';
import { login as apiLogin, setup as apiSetup } from '../api/apiService';
import { ROLE_PERMISSIONS, hasPermission as checkPermission, canAccessPage as checkCanAccessPage } from '../utils/permissions';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [needsSetup, setNeedsSetup] = useState(false);

    useEffect(() => {
        // On mount: restore session from localStorage
        // Clear old data if present
        localStorage.removeItem('citadel_user');
        
        // Check if setup has been completed
        const setupComplete = localStorage.getItem('crm_setup_complete');
        setNeedsSetup(!setupComplete);
        
        const savedSession = localStorage.getItem('crm_user');
        if (savedSession) {
            try {
                const parsedSession = JSON.parse(savedSession);
                setUser(parsedSession);
                setNeedsSetup(false);
            } catch (e) {
                console.error('Failed to parse saved session', e);
                localStorage.removeItem('crm_user');
            }
        }
        setLoading(false);
    }, []);

    const normalizeRole = (role) => {
        if (!role) return 'Staff';
        const r = role.trim().toLowerCase();
        if (r === 'admin') return 'Admin';
        if (r === 'manager') return 'Manager';
        if (r === 'staff') return 'Staff';
        return role;
    };

    const login = async (email, password) => {
        try {
            const response = await apiLogin(email, password);

            if (!response.success) {
                throw new Error(response.error || "Login failed");
            }

            const rawRole = response.user.Role || response.user['Role (Admin/Staff)'];
            const userData = {
                token: response.token,
                UserID: response.user.UserID,
                FullName: response.user.FullName,
                Email: response.user.Email,
                Role: normalizeRole(rawRole)
            };

            setUser(userData);
            localStorage.setItem('crm_user', JSON.stringify(userData));
            return userData;
        } catch (error) {
            console.error('Login failed', error);
            throw error;
        }
    };

    const setupInitialConfig = async (config) => {
        try {
            const response = await apiSetup(config);

            if (!response.success) {
                throw new Error(response.message || "Setup failed");
            }

            const userData = {
                token: response.token,
                UserID: response.user.UserID,
                FullName: response.user.FullName,
                Email: response.user.Email,
                Role: response.user.Role
            };

            setUser(userData);
            localStorage.setItem('crm_user', JSON.stringify(userData));
            localStorage.setItem('crm_company_name', config.companyName);
            localStorage.setItem('crm_setup_complete', 'true');
            setNeedsSetup(false);
            return userData;
        } catch (error) {
            console.error('Setup failed', error);
            throw error;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('crm_user');
    };

    const getCompanyName = () => {
        return localStorage.getItem('crm_company_name') || 'CRM System';
    };

    const isAdmin = user?.Role === 'Admin';
    const isManager = user?.Role === 'Manager';
    const isStaff = user?.Role === 'Staff';
    const isUser = user?.Role === 'User';

    const hasPermission = (permission) => checkPermission(user?.Role, permission);
    const canAccessPage = (page) => checkCanAccessPage(user?.Role, page);

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                needsSetup,
                login,
                setupInitialConfig,
                logout,
                getCompanyName,
                isAdmin,
                isManager,
                isStaff,
                isUser,
                hasPermission,
                canAccessPage,
                permissions: ROLE_PERMISSIONS[user?.Role] || []
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

