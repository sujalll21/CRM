const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL;

// --- MOCK DATABASE (persisted to localStorage so data survives page refreshes) ---
const MOCK_DB_KEY = 'crm_mock_db';

function createInitialMockDB() {
    return {
        users: [],
        customers: [],
        leads: [],
        interactions: [],
        quotations: [],
        orders: [],
        payments: [],
        reminders: [],
        products: [],
        settings: [
            { SettingKey: 'PriceApprovalThreshold', SettingValue: '3650' },
            { SettingKey: 'CreditApprovalThresholdDays', SettingValue: '45' },
            { SettingKey: 'AutoFollowUpEmailEnabled', SettingValue: 'true' },
            { SettingKey: 'CompanyName', SettingValue: 'CRM System' }
        ],
        stats: {
            newLeadsToday: 0,
            totalLeads: 0,
            quotationsSent: 0,
            ordersConfirmed: 0,
            pendingPayments: 0,
            overduePayments: 0,
            leadsBySource: [],
            leadsByStatus: []
        }
    };
}

function loadMockDB() {
    try {
        const saved = localStorage.getItem(MOCK_DB_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            // Merge with initial structure to handle new keys added over time
            return { ...createInitialMockDB(), ...parsed };
        }
    } catch (e) { /* ignore parse errors */ }
    return createInitialMockDB();
}

function saveMockDB() {
    try {
        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(MOCK_DB));
    } catch (e) { /* ignore storage errors */ }
}

// Load from localStorage; also keep in globalThis for HMR stability
if (!globalThis.__NEXUS_MOCK_DB__) {
    globalThis.__NEXUS_MOCK_DB__ = loadMockDB();
}
let MOCK_DB = globalThis.__NEXUS_MOCK_DB__;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function apiCall(action, payload = {}) {
    // Check if we have a real backend, otherwise use MOCK!
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("YOUR_")) {
        console.warn(`[Mock API] Intercepting ${action}`, payload);
        await delay(600); // simulate network latency

        switch (action) {
            case 'login': {
                const DEFAULT_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'mcciaexplore@gmail.com';
                const DEFAULT_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'mccia@123';

                // Check registered users first
                const user = MOCK_DB.users.find(u => u.Email.toLowerCase() === payload.email.toLowerCase());
                if (user && user.Password === payload.password) {
                    return { success: true, token: 'mock-token-' + user.UserID, user };
                }

                // Fallback to hardcoded default admin credentials
                if (payload.email.toLowerCase() === DEFAULT_EMAIL.toLowerCase() && payload.password === DEFAULT_PASSWORD) {
                    const defaultAdmin = {
                        UserID: 'USR-DEFAULT',
                        FullName: 'Admin',
                        Email: DEFAULT_EMAIL,
                        Role: 'Admin',
                        IsActive: true
                    };
                    return { success: true, token: 'mock-token-USR-DEFAULT', user: defaultAdmin };
                }

                return { success: false, error: 'Invalid email or password.' };
            }

            case 'setup': {
                // Create initial admin user and company settings
                const adminUser = {
                    UserID: 'USR-001',
                    FullName: payload.adminName,
                    Email: payload.adminEmail,
                    Phone: '',
                    Role: 'Admin',
                    IsActive: true,
                    Password: payload.adminPassword
                };

                MOCK_DB.users = [adminUser];

                // Update company name in settings
                const companySettingIdx = MOCK_DB.settings.findIndex(s => s.SettingKey === 'CompanyName');
                if (companySettingIdx > -1) {
                    MOCK_DB.settings[companySettingIdx].SettingValue = payload.companyName;
                } else {
                    MOCK_DB.settings.push({ SettingKey: 'CompanyName', SettingValue: payload.companyName });
                }

                if (payload.companyWebsite) {
                    const websiteIdx = MOCK_DB.settings.findIndex(s => s.SettingKey === 'CompanyWebsite');
                    if (websiteIdx > -1) {
                        MOCK_DB.settings[websiteIdx].SettingValue = payload.companyWebsite;
                    } else {
                        MOCK_DB.settings.push({ SettingKey: 'CompanyWebsite', SettingValue: payload.companyWebsite });
                    }
                }

                // Mark setup as complete
                MOCK_DB.settings.push({ SettingKey: 'SetupComplete', SettingValue: 'true' });
                saveMockDB();
                return {
                    success: true,
                    token: 'mock-token-' + adminUser.UserID,
                    user: adminUser,
                    message: 'Setup completed successfully'
                };
            }

            case 'getDashboardStats':
                return MOCK_DB.stats;

            case 'getSettings':
                return MOCK_DB.settings;

            case 'updateSetting':
                const setIdx = MOCK_DB.settings.findIndex(s => s.SettingKey === payload.SettingKey);
                if (setIdx > -1) MOCK_DB.settings[setIdx].SettingValue = payload.SettingValue;
                else MOCK_DB.settings.push({ SettingKey: payload.SettingKey, SettingValue: payload.SettingValue });
                saveMockDB();
                return { success: true };

            case 'getUsers': return MOCK_DB.users;

            case 'createUser':
                const newUser = {
                    UserID: `USR-${Date.now()}`,
                    FullName: payload.FullName,
                    Email: payload.Email,
                    Phone: payload.Phone || '',
                    Role: payload.Role || 'Staff',
                    IsActive: true
                };
                MOCK_DB.users.push(newUser);
                saveMockDB();
                return { success: true, UserID: newUser.UserID };

            case 'updateUser':
                const userIdx = MOCK_DB.users.findIndex(u => u.UserID === payload.UserID);
                if (userIdx > -1) {
                    if (payload.updates.FullName) MOCK_DB.users[userIdx].FullName = payload.updates.FullName;
                    if (payload.updates.Phone) MOCK_DB.users[userIdx].Phone = payload.updates.Phone;
                    if (payload.updates.Role) MOCK_DB.users[userIdx].Role = payload.updates.Role;
                    if (payload.updates.PasswordHash) MOCK_DB.users[userIdx].PasswordHash = payload.updates.PasswordHash;
                }
                saveMockDB();
                return { success: true };

            case 'deactivateUser':
                const userIdx2 = MOCK_DB.users.findIndex(u => u.UserID === payload.UserID);
                if (userIdx2 > -1) {
                    MOCK_DB.users[userIdx2].IsActive = false;
                }
                saveMockDB();
                return { success: true };
            case 'getCustomers': return MOCK_DB.customers;
            case 'getCustomerById': {
                const cust = MOCK_DB.customers.find(c => c.CustomerID === payload.customerID);
                return cust || { success: false, message: 'Customer not found' };
            }
            case 'getLeads': return MOCK_DB.leads;
            case 'getLeadById': {
                const foundLead = MOCK_DB.leads.find(l => l.LeadID === payload.leadID);
                if (!foundLead) return { success: false, message: 'Lead not found' };
                const foundCust = MOCK_DB.customers.find(c => c.CustomerID === foundLead.CustomerID);
                return { lead: foundLead, customer: foundCust || null };
            }
            case 'getInteractions': return MOCK_DB.interactions.filter(i => i.LeadID === payload.LeadID);
            case 'getQuotations': return MOCK_DB.quotations;
            case 'getOrders': return MOCK_DB.orders;
            case 'getPayments': return MOCK_DB.payments;
            case 'getReminders': return MOCK_DB.reminders;

            case 'updateReminderStatus':
                const rem = MOCK_DB.reminders.find(r => r.ReminderID === payload.ReminderID);
                if (rem) {
                    rem["Status (Pending/Dismissed/Completed)"] = payload.Status;
                    rem.Status = payload.Status;
                }
                saveMockDB();
                return { success: true };

            case 'updateLead':
                const led = MOCK_DB.leads.find(l => l.LeadID === payload.LeadID);
                if (led) Object.assign(led, payload);
                saveMockDB();
                return { success: true };

            case 'updateOrderStatus':
                const ord = MOCK_DB.orders.find(o => o.OrderID === payload.OrderID);
                if (ord) ord.Status = payload.Status;
                saveMockDB();
                return { success: true };

            case 'createLead':
                // Handle CustomerData — create a mock customer if needed
                let mockCustID = payload.CustomerID;
                if (!mockCustID && payload.CustomerData) {
                    mockCustID = `CUS-${Date.now()}`;
                    MOCK_DB.customers.unshift({ CustomerID: mockCustID, ...payload.CustomerData });
                }
                const leadStatus = payload.ImportedStatus || 'New';
                const newLead = {
                    LeadID: `L-${Date.now()}`,
                    CustomerID: mockCustID,
                    CreatedAt: payload.ImportedDate || new Date().toISOString(),
                    "LeadStatus (New/Contacted/Quoted/Negotiating/Won/Lost)": leadStatus,
                    "ProductRequired (AAC Blocks/Citabond Mortar/Kavach Plaster)": payload.ProductRequired || '',
                    "LeadSource (Phone/Instagram/Facebook/Walk-in)": payload.LeadSource || '',
                    AssignedUserID: payload.AssignedUserID || '',
                    ContactPerson: payload.ContactPerson || '',
                    Region: payload.Region || '',
                    Remark1: payload.Remark1 || '',
                    Remark2: payload.Remark2 || '',
                    OrderFlag: payload.OrderFlag || 'N',
                    OrderValue: payload.OrderValue || '',
                    PaymentStatus: payload.PaymentStatus || '',
                    AdName: payload.AdName || '',
                    CampaignName: payload.CampaignName || '',
                    QuantityRequired: payload.QuantityRequired || '',
                    RequirementTimeline: payload.RequirementTimeline || ''
                };
                MOCK_DB.leads.unshift(newLead);
                saveMockDB();
                return { success: true, LeadID: newLead.LeadID, CustomerID: mockCustID };

            case 'createCustomer':
                const newCust = { CustomerID: `CUS-${Date.now()}`, ...payload };
                MOCK_DB.customers.unshift(newCust);
                saveMockDB();
                return { success: true };

            case 'getProducts': return MOCK_DB.products;

            case 'createProduct': {
                const p = {
                    ProductID: `PRD-${Date.now()}`,
                    ProductName: payload.ProductName,
                    Description: payload.Description || '',
                    Unit: payload.Unit || '',
                    IsActive: true,
                    CreatedAt: new Date().toISOString()
                };
                MOCK_DB.products.push(p);
                saveMockDB();
                return { success: true, ProductID: p.ProductID };
            }

            case 'updateProduct': {
                const idx = MOCK_DB.products.findIndex(p => p.ProductID === payload.ProductID);
                if (idx > -1) Object.assign(MOCK_DB.products[idx], payload.updates);
                saveMockDB();
                return { success: true };
            }

            case 'deleteProduct': {
                const idx = MOCK_DB.products.findIndex(p => p.ProductID === payload.ProductID);
                if (idx > -1) MOCK_DB.products.splice(idx, 1);
                saveMockDB();
                return { success: true };
            }

            default:
                return { success: true }; // catch all pass
        }
    }

    // --- REAL API CALLS IF CONFIGURED ---
    try {
        const response = await fetch(APPS_SCRIPT_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=utf-8",
            },
            body: JSON.stringify({ action, ...payload }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Note: For login we might return data directly, because the google script
        // returns {success: true, token, user}.
        if (action === 'login') return data;

        if (!data.success && typeof data.success !== 'undefined') {
            throw new Error(data.message || data.error || "API request failed");
        }

        return data.data !== undefined ? data.data : data;
    } catch (err) {
        console.error(`API Error [${action}]: `, err);
        throw err;
    }
}

// Auth
export const login = (email, password) => apiCall('login', { email, password }).then(res => ({ token: res.token, user: res.user, ...res }));
export const setup = (config) => apiCall('setup', config).then(res => ({ token: res.token, user: res.user, ...res }));
export const changePassword = (userID, oldPassword, newPassword) => apiCall('changePassword', { userID, oldPassword, newPassword });

// Users
export const getUsers = () => apiCall('getUsers');
export const createUser = (data) => apiCall('createUser', data);
export const updateUser = (id, data) => apiCall('updateUser', { UserID: id, updates: data });
export const deactivateUser = (id) => apiCall('deactivateUser', { UserID: id });

// Customers
export const getCustomers = (filters = {}) => apiCall('getCustomers', filters);
export const getCustomerById = (id) => apiCall('getCustomerById', { customerID: id });
export const createCustomer = (data) => apiCall('createCustomer', data);
export const updateCustomer = (id, data) => apiCall('updateCustomer', { CustomerID: id, updates: data });

// Leads
export const getLeads = (filters = {}) => apiCall('getLeads', filters);
export const getLeadById = (id) => apiCall('getLeadById', { leadID: id });
export const createLead = (data) => apiCall('createLead', data);
export const updateLead = (id, data) => apiCall('updateLead', { LeadID: id, ...data });

// Interactions
export const getInteractions = (leadId) => apiCall('getInteractions', { LeadID: leadId });
export const createInteraction = (data) => apiCall('createInteraction', data);

// Quotations
export const getQuotations = (leadId) => apiCall('getQuotations', { LeadID: leadId });
export const createQuotation = (data) => apiCall('createQuotation', data);
export const updateQuotation = (id, data) => apiCall('updateQuotation', { QuotationID: id, updates: data });
export const approveQuotation = (id) => apiCall('approveQuotation', { QuotationID: id });

// Orders
export const getOrders = (filters = {}) => apiCall('getOrders', filters);
export const createOrder = (data) => apiCall('createOrder', data);
export const updateOrderStatus = (id, status) => apiCall('updateOrderStatus', { OrderID: id, Status: status });

// Payments
export const getPayments = (filters = {}) => apiCall('getPayments', filters);
export const createPayment = (data) => apiCall('createPayment', data);
export const updatePayment = (id, data) => apiCall('updatePayment', { PaymentID: id, updates: data });
export const approveCredit = (id) => apiCall('approveCredit', { PaymentID: id });

// Reminders
export const getReminders = (userId) => apiCall('getReminders', { AssignedUserID: userId, onlyPending: true });
export const updateReminderStatus = (id, status) => apiCall('updateReminderStatus', { ReminderID: id, Status: status });
export const createReminder = (data) => apiCall('createReminder', data);

// Dashboard
export const getDashboardStats = () => apiCall('getDashboardStats');

// Settings
export const getSettings = () => apiCall('getSettings');
export const updateSetting = (key, value) => apiCall('updateSetting', { SettingKey: key, SettingValue: value });

// Products
export const getProducts = () => apiCall('getProducts');
export const createProduct = (data) => apiCall('createProduct', data);
export const updateProduct = (id, data) => apiCall('updateProduct', { ProductID: id, updates: data });
export const deleteProduct = (id) => apiCall('deleteProduct', { ProductID: id });
