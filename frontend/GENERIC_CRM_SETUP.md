# 🚀 Generic CRM System - Setup & Usage Guide

Welcome to the **Generic CRM System** – a fully customizable, white-label Customer Relationship Management platform built with React, Vite, and Tailwind CSS.

## 📋 Quick Start

### **First Launch**
When you first access the application at `http://localhost:5173`, you'll be automatically directed to the **Setup Wizard** where you can:

1. **Configure Your Company** (Step 1)
   - Enter your company name
   - Add your company website (optional)

2. **Create Admin Account** (Step 2)
   - Set up your first admin user
   - Create a secure password (minimum 6 characters)

3. **Review & Confirm** (Step 3)
   - Verify all information before finalizing setup
   - All settings can be changed later in the Settings page

### **After Setup Completion**
You'll be automatically logged in and redirected to the Dashboard. Your company name will appear throughout the system.

---

## 🎯 Features

### **Role-Based Access Control**
- **Admin**: Full access to all features, user management, and settings
- **Manager**: Can manage team leads/customers and monitor performance
- **Staff**: Can manage their assigned leads and create quotations
- **User**: View-only access to their assigned leads

### **Core Modules**

| Module | Purpose |
|--------|---------|
| **Dashboard** | Central hub with KPIs, charts, and team performance |
| **Leads** | Manage potential customers and opportunities |
| **Customers** | Store and manage customer profiles and interactions |
| **Quotations** | Create and track sales quotations |
| **Orders** | Manage confirmed orders and fulfillment |
| **Payments** | Track and approve payment transactions |
| **Reminders** | Set and manage follow-up reminders |
| **Settings** | Configure company information and preferences |
| **Users** | Create and manage team members |

---

## 🎨 Branding & Customization

### **Company Name**
- Set during initial setup
- Update anytime in **Settings → Company Information**
- Appears in:
  - Sidebar header
  - Browser tab
  - All communications

### **Color Theme**
The system uses a **professional blue/purple gradient** theme. To customize colors:

1. Edit `src/index.css` - Modify Tailwind color utilities
2. Update `tailwind.config.js` - Extend color palette
3. Rebuild with `npm run build`

### **Remove Branding (White-Label)**
- Replace the "CRM" logo/text with your own (Sidebar, Login page)
- Customize welcome messages in component files
- Add your company logo by updating image imports

---

## 🔐 Security & Best Practices

### **Authentication**
- Credentials stored securely with JWT tokens
- Session persistence via localStorage
- Automatic logout on page reload

### **Production Deployment**
1. **Password Hashing**: Replace plain-text passwords with bcrypt hashing
2. **Database**: Connect to real backend (Google Apps Script, Node.js, Firebase, etc.)
3. **SSL/HTTPS**: Always use HTTPS in production
4. **Environment Variables**: Store API keys in `.env` file
5. **CORS**: Configure proper CORS policies
6. **Rate Limiting**: Implement API rate limiting

### **For Google Apps Script Backend**
```javascript
// Set in .env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/d/{SCRIPT_ID}/usercontent
```

---

## 💻 Development

### **Start Development Server**
```bash
npm run dev
```
Starts Vite server on `http://localhost:5173`

### **Build for Production**
```bash
npm run build
```
Creates optimized build in `dist/` folder

### **Lint Code**
```bash
npm run lint
```
Checks code quality with ESLint

### **Preview Production Build**
```bash
npm run preview
```
Serves production build locally

---

## 📁 Project Structure

```
📦 frontend/
├── src/
│   ├── pages/              # Page components
│   │   ├── LoginPage.jsx
│   │   ├── SetupWizardPage.jsx  ← First-time setup
│   │   ├── DashboardPage.jsx
│   │   ├── LeadsPage.jsx
│   │   └── ...
│   ├── components/         # Reusable components
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Topbar.jsx
│   │   │   └── Layout.jsx
│   │   └── common/
│   ├── context/           # React Context (Auth, Reminders)
│   ├── api/              # API service layer
│   │   └── apiService.js
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Helper functions
│   └── main.jsx          # Entry point
├── vite.config.js
├── tailwind.config.js
├── package.json
└── index.html
```

---

## 🔄 Data Flow

```
┌─────────────────────┐
│  User Login/Setup   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  AuthContext        │ ← Manages authentication state
│  (session mgmt)     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  apiService.js      │ ← Handles API calls
│  (mock/real backend)│
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  globalThis DB      │ ← Mock database (dev)
│  or Backend API     │ ← Real backend (prod)
└─────────────────────┘
```

---

## 📊 Database Schema (Mock)

### **Users**
```javascript
{
  UserID: 'USR-001',
  FullName: 'John Doe',
  Email: 'john@company.com',
  Phone: '+1234567890',
  Role: 'Admin|Manager|Staff|User',
  IsActive: true,
  Password: 'hashedPassword'
}
```

### **Leads**
```javascript
{
  LeadID: 'LEAD-001',
  CustomerID: 'CUS-001',
  Source: 'Website|Referral|Email|...',
  Status: 'New|Qualified|Won|Lost|...',
  Value: 50000,
  CreatedDate: '2026-03-11',
  AssignedTo: 'USR-001'
}
```

### **Quotations**
```javascript
{
  QuotationID: 'QT-001',
  LeadID: 'LEAD-001',
  Amount: 50000,
  ExpiryDate: '2026-03-25',
  Status: 'Pending|Approved|Rejected|...',
  CreatedBy: 'USR-001'
}
```

---

## 🚑 Troubleshooting

### **Setup Wizard Not Appearing**
- Clear localStorage: `localStorage.clear()`
- Reload the page
- Check browser console for errors

### **Cannot Login After Setup**
- Verify credentials match exactly (case-sensitive email)
- Check browser console for error messages
- Try clearing cache: Ctrl+Shift+Del

### **Styling Issues**
- Rebuild Tailwind: `npm run build`
- Check CSS file loaded: DevTools → Network → CSS
- Verify tailwind.config.js is properly configured

### **Performance Issues**
- Check browser DevTools Performance tab
- Look for console errors
- Clear browser cache and localStorage
- Reduce number of records in mock data

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| **React 19** | UI framework |
| **Vite 7** | Build tool & dev server |
| **Tailwind CSS 3** | Styling framework |
| **React Router 6** | Client-side routing |
| **Lucide React** | Icon library |
| **Recharts 3** | Chart visualizations |
| **React Hot Toast 2** | Notifications |
| **date-fns 4** | Date utilities |
| **XLSX** | Excel import/export |

---

## 🌐 Deployment

### **Local Development**
```bash
npm run dev
```

### **Docker Deployment**
```bash
# Build Docker image
docker build -t my-crm:latest .

# Run container
docker run -p 5173:5173 my-crm:latest
```

### **Cloud Deployment** (Vercel, Netlify, AWS)
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables in platform settings
5. Deploy on push to main branch

---

## 📞 Support & Resources

- **Documentation**: See this file or check inline code comments
- **Issues**: Check browser console (F12 → Console tab)
- **Backend Setup**: See `SETUP_GOOGLE_SHEETS.md` for Google Apps Script integration

---

## 📝 License

This is a generic, open-source CRM system. Feel free to customize and deploy for your needs.

---

**Ready to get started? Access the setup wizard at `http://localhost:5173` and begin configuring your CRM system!** 🚀
