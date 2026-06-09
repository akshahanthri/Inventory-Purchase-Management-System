# Veloce: Enterprise Inventory Purchase Management System

A production-ready, highly aesthetic enterprise portal designed to coordinate vendors agreements, purchases logs, financial analytics, dynamic reports, and administrative audit logs.

This application is built with a sleek, interactive UX matching commercial standards (similar to SAP, Zoho Inventory, Odoo, and NetSuite) and implements full role-based access controls, JWT session tracking, and fluid Light/Dark theme toggles.

---

## 🏗️ System Architecture

The project follows a clean decoupled structure:

```
inventory-purchase-management-system/
├── backend/
│   ├── middleware/
│   │   └── auth.js             # JWT Verification & Role Authorization
│   ├── routes/
│   │   ├── auth.js             # User login, logout, active sessions
│   │   ├── vendors.js          # CRUD & aggregate purchase spend metrics
│   │   ├── purchases.js        # CRUD, live cost calculations, autocomplete linkages
│   │   ├── dashboard.js        # KPI totals, Recharts trend datasets, operational feeds
│   │   └── auditLogs.js        # Chronicle operational histories list
│   ├── utils/
│   │   └── logger.js           # Database audit log writer
│   ├── .env                    # PORT, DB, and Secret configs
│   ├── database.sql            # MySQL schema statements
│   ├── db.js                   # Connection pooling and auto-initialization engine
│   ├── seed.js                 # Bcrypt hashing seeder for mock assets
│   ├── index.js                # API server boot entrypoint
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   │   ├── Layout.jsx   # Page shell coordinator
│   │   │   │   ├── Sidebar.jsx  # Left navigation collapsible list
│   │   │   │   └── TopBar.jsx   # Header with Live Fuzzy Search & theme toggles
│   │   │   └── ProtectedRoute.jsx # Secure route guard checks
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Security session hook
│   │   ├── pages/
│   │   │   ├── Login.jsx        # Premium glassmorphic panel with dev bypass buttons
│   │   │   ├── Dashboard.jsx    # Metrics grid, Recharts, recent events pipelines
│   │   │   ├── Purchases.jsx    # Table ledger, live form calculators, CSV exporter
│   │   │   ├── Vendors.jsx      # Supplier logs table, side transaction ledger drawer
│   │   │   ├── Reports.jsx      # Date range pickers, aggregates, web-print-to-PDF styles
│   │   │   ├── AuditLogs.jsx    # Admin operational logs list
│   │   │   └── Settings.jsx     # Profile specs and active access policies
│   │   ├── api.js               # Axios instance with auth headers interceptors
│   │   ├── theme.js             # Dynamic MUI Light/Dark HSL theme configs
│   │   ├── index.css            # Google Fonts import, scrollbars, print styles
│   │   ├── main.jsx
│   │   └── App.jsx              # Navigation routes and baseline baseline wrappers
│   └── package.json
└── README.md                    # Operational manual
```

---

## ⚙️ Installation & Operations Guide

### Prerequisites
* **Node.js** (v16.x or newer) and **npm**
* **MySQL Server** (Running locally on default port `3306`)

---

### Step 1: Backend Setup
1. Open your terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Open `backend/.env` in your text editor and ensure the MySQL connection credentials match your environment (e.g. database password, username). By default, it is configured for username `root` with a blank password.

---

### Step 2: Database Initialization & Seeding
The backend is completely self-initializing! If you start the server, it will check if `inventory_db` exists, construct the tables from the schema automatically, and initialize pooling.

To instantly seed the system with realistic corporate transactions spread over the last four months for graphs rendering, run the seed script:
```bash
node seed.js
```
*This script uses `bcryptjs` to encrypt default testing passwords and registers 5 vendors, 14 purchase logs, and operational compliance audit trails.*

---

### Step 3: Launching the REST API Server
To start the backend API server with nodemon hot-reload support, run:
```bash
npm run dev
```
The server will boot on **`http://localhost:5000`**. You can verify connectivity by opening the health monitor at: `http://localhost:5000/api/health`.

---

### Step 4: Frontend Client Setup
1. Open a new terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install client dependencies:
   ```bash
   npm install
   ```
3. Start the Vite hot-reloading development server:
   ```bash
   npm run dev
   ```
Vite will compile and launch the application. Open **`http://localhost:5173`** in your browser to evaluate!

---

## 🔐 Default Login Accounts

For seamless evaluation, we seeded two testing profiles. You can type them manually or click the **Developer Demo Shortcuts** at the bottom of the Login Page to bypass typing:

1. **Administrative Access (Full CRUD Privileges)**:
   * **Email**: `admin@enterprise.com`
   * **Password**: `Admin123!`
   * *Capability*: Full access to add, edit, or delete vendors and purchases, view compliance logs, print reports, and test CSV downloads.

2. **Standard Access (Read-Only Portal)**:
   * **Email**: `user@enterprise.com`
   * **Password**: `User123!`
   * *Capability*: View dashboards, browse vendors, and explore purchase registries. Creating, editing, or deleting items is blocked, and submit buttons are hidden/disabled in the interface.

---

## ✨ Enterprise UX Highlights

* **Auto-Cost Form Calculator**: In the Add/Edit Purchase forms, changing the Quantity or Unit Price immediately computes the Total cost in a highlighted indicator box on the fly, avoiding manual mistakes.
* **Live Fuzzy Global Search**: Typing in the top navigation header query bar matches parameters instantly against active items or vendors in the background. Selecting a result redirects the operator pre-filtered.
* **Supplier Detail Drawers**: In the Vendors directory, clicking the history button slides out a dedicated drawer querying purchases records specifically linked to that supplier.
* **High-Fidelity PDF Printing**: The Reports module contains a specialized `@media print` style map. Native printing (`Ctrl + P`) dynamically strips down headers, navigation panels, and buttons, producing a clean, aligned, corporate audit PDF report.
