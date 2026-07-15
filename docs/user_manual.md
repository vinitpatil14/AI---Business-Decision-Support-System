# AI Business Decision Support System (BDSS) User Manual

Welcome to the AI BDSS. This manual details instructions to operate the platform.

---

## 🔑 Default Authorization Credentials

The database seeding initializes three accounts mapping to different levels of clearance:

1. **System Administrator (ADMIN)**:
   - **Email**: `admin@bdss.com`
   - **Password**: `admin123`
   - **Clearance**: Full read/write for HR Employees, Sales, Inventory catalog, Settings and AI Engine.
   
2. **Operations Lead (MANAGER)**:
   - **Email**: `manager@bdss.com`
   - **Password**: `manager123`
   - **Clearance**: Management of products, suppliers, stock levels, expense approvals, and AI audits.
   
3. **Sales Representative (STAFF)**:
   - **Email**: `staff@bdss.com`
   - **Password**: `staff123`
   - **Clearance**: Standard POS billing checkouts, stock checking, and viewing dashboard metrics.

---

## 🛒 Using Point of Sale (POS) Billing

1. Select **Sales & Invoices** from the sidebar panel.
2. Select a product from the dropdown catalog.
3. Input the quantity to sell, and click **Add Item**.
4. To link to a CRM client, select from the **CRM Customer** selector.
5. Choose payment parameters (**PAID**, **PARTIAL**, or **UNPAID**).
6. Click **Confirm & Finalize Transaction**.
7. The sale is written to the ledger. Click the **PDF** export icon to download a styled PDF receipt invoice.

---

## 📦 Managing Product Inventory

- View product SKU registries and stock counts under the **Inventory** tab.
- If quantities drop below the safety limit, the system highlights the row with a **Low Stock** badge.
- Click **+5** or **-** icons to trigger stock adjustments manually (e.g. log incoming supplier shipments).
- Add new products using the registration card, assigning cost metrics, minimum thresholds, categories, and suppliers.

---

## 🧠 Triggering AI Workspace Analysis

1. Go to the **AI Workspace** tab.
2. Click any of the three analysis triggers:
   - **Sales Forecast Engine**: Predicts future sales and highlights focus items.
   - **Supply Chain Restock Audit**: Tabulates order deficits and supplier targets.
   - **Expense Anomaly Scanner**: Audits expenses to detect anomalies.
3. The results are rendered as a styled report. Click **Save Report to Log Archive** to write the record to history.
4. *Configuration*: You can change the model selected (e.g. `gemma:2b` or `llama3.1:8b`) under the **System Settings** page.
