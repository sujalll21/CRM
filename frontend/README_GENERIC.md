# 🎯 CRM System - Generic Edition

A fully customizable, white-label Customer Relationship Management system built for anyone to deploy and use.

## 🚀 Quick Start (30 seconds)

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open browser
# Visit: http://localhost:5173
```

**That's it!** The Setup Wizard will appear automatically for first-time setup.

---

## ⚙️ First-Time Setup

When you access the application for the first time, you'll see the **Setup Wizard**:

### **Step 1:** Company Information
- Enter your company name
- Add website (optional)

### **Step 2:** Create Admin Account
- Full name
- Email address
- Secure password

### **Step 3:** Review & Confirm
- Verify all details
- Complete setup
- Auto-login to dashboard

---

## 📋 Simple Usage Example

```
1. Run: npm run dev
2. Browser opens: http://localhost:5173
3. Setup Wizard appears automatically
4. Fill in your company details
5. Create admin account
6. Dashboard ready to use!
```

---

## 🎨 Customize Your Branding

### **Change Company Name**
- Done automatically during setup
- Can update in Settings page anytime

### **Change Logo**
Edit `src/components/layout/Sidebar.jsx`:
```javascript
<div>YOUR_LOGO_HERE</div>
```

### **Change Colors**
Edit `tailwind.config.js`:
```javascript
colors: {
  primary: '#YOUR_COLOR',
}
```

---

## 📦 For Production

### **Build**
```bash
npm run build
```

### **Deploy to Vercel/Netlify/AWS**
```bash
# Connect your git repo
# Build: npm run build
# Output: dist/
```

### **Connect Real Backend**
Create `.env` file:
```
VITE_APPS_SCRIPT_URL=https://your-backend.com
```

---

## 🎯 Features

- ✅ Dashboard with analytics
- ✅ Leads & Customers management
- ✅ Quotations & Orders tracking
- ✅ Payment management
- ✅ Team reminders & follow-ups
- ✅ User management
- ✅ Role-based access (Admin, Manager, Staff, User)
- ✅ Mobile responsive
- ✅ Professional UI

---

## 📂 Project Structure

```
├── src/
│   ├── pages/           # Page components
│   ├── components/      # Reusable components
│   ├── context/         # State management
│   ├── api/            # API calls
│   └── utils/          # Helper functions
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## 📖 Documentation

- **Setup Guide**: See `GENERIC_CRM_SETUP.md`
- **Conversion Summary**: See `GENERIC_CONVERSION_SUMMARY.md`
- **Backend Setup**: See `SETUP_GOOGLE_SHEETS.md`

---

## 📱 Supported on

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers
- ✅ Tablets

---

## 🔐 Security Note

⚠️ **For Production Use:**
- Enable HTTPS
- Hash passwords (bcrypt)
- Connect to real backend
- Configure authentication
- Set up database

---

## 🎓 Learn More

This CRM system is built with:
- **React** - Modern UI library
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Styling framework
- **Recharts** - Data visualization

---

## 🤝 Ready to Start?

1. Clone the repo
2. Run `npm install`
3. Run `npm run dev`
4. Open `http://localhost:5173`
5. Complete the setup wizard
6. Start using your CRM!

**Your CRM is ready in seconds - no coding required!** 🚀

---

**Questions?** Check the documentation files or look at inline code comments.

Happy CRMing! 🎉
