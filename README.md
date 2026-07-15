# 🧠 AuraDecide AI - Cognitive Business Decision Support Suite

<div align="center">
  <img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2306B6D4' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1 0-3.12 3 3 0 0 1 0-4.88 2.5 2.5 0 0 1 0-3.12A2.5 2.5 0 0 1 9.5 2Z'/><path d='M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 0-3.12 3 3 0 0 0 0-4.88 2.5 2.5 0 0 0 0-3.12A2.5 2.5 0 0 0 14.5 2Z'/></svg>" width="100" />
  <h3>⚡ Quantum-Grade Corporate Analytics & Safety Cushion Engines ⚡</h3>
  <p>A unified AI-driven Decision Support System (BDSS) built with React, Node.js Express, and Prisma SQLite.</p>
</div>

---

## 🚀 Core Features

AuraDecide AI organizes administrative, logistic, and financial layers into one dashboard:

- 📊 **Dynamic POS Billing**: Real-time sales transactions with custom sales tax, currency picker, and automatic catalog inventory stock updating.
- 📦 **Threshold Inventory Auditing**: Auto-calculates safety cushions. Generates notifications when items drop below min-buffer limits.
- 💸 **Expense Verification Workflows**: Flags high-value expenses (>$3,000) for Manager/Admin review.
- 🧠 **AI Decision Core**: Leverages Ollama (Llama 3.1) locally for generating deep sales forecasts, supply chain audits, and anomaly detection. Falls back to a rule-engine if offline.
- 👤 **Holographic Profile Cropper**: Native HTML5 Canvas cropping engine to customize cashier display avatars.
- 🔒 **Dynamic White-Labeling**: Customize brand name, currency, and tax rate system-wide from the settings pane.

---

## 📐 Architecture Flowchart

```mermaid
graph TD
    Client[React SPA client] -->|Axios REST / JWT| Auth[Express Auth router]
    Client -->|Axios REST / JWT| API[Express Controller API]
    API -->|Prisma ORM| SQLite[(Local SQLite dev.db)]
    API -->|Local Port 11434| Ollama[Ollama Llama 3.1 Engine]
    Ollama -.->|Connection Fails| RuleEngine[Fallback Rule-Based Audit]
```

---

## 🛠️ Installation & Setup (Local Development)

### Prerequisites
- Node.js (v18+)
- SQLite3
- Git

### 1. Backend Server Configuration
Navigate to the `backend` folder:
```bash
cd backend
```
Install project packages:
```bash
npm install
```
Create a `.env` file in the `backend` folder:
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="auradecide-secret-key-12345"
OLLAMA_URL="http://localhost:11434"
```
Apply migrations to sync your SQLite database and seed initial profiles:
```bash
npx prisma db push
npx prisma db seed
```
Start the API development server:
```bash
npm run dev
```

### 2. Frontend React Client Configuration
Navigate to the `frontend` folder:
```bash
cd ../frontend
```
Install dependencies:
```bash
npm install --legacy-peer-deps
```
Start the Vite server:
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser!

---

## 🔑 Seeding User Profiles

Use these seeded accounts to test different permission level states:

| Role | Username | Password | Permissions |
|---|---|---|---|
| **Administrator** | `admin@bdss.com` | `admin123` | Full HR, system settings, and approvals |
| **Manager** | `manager@bdss.com` | `manager123` | Inventory, expenses, and AI center |
| **Staff/Cashier** | `staff@bdss.com` | `staff123` | Basic POS Billing and read-only views |

---

## 🚢 Live Cloud Production Launch
To deploy live with PostgreSQL and Supabase, read the deployment playbook at [deploy.md](file:///D:/BDSS/deploy.md).
