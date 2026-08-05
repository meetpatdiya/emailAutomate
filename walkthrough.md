# SQL Server Backend Setup & API Usage Guide

The backend for Microsoft SQL Server with **`Leads`** and **`LeadsEmail`** tables has been generated and validated.

---

## 📁 Created Files Overview

| File Path | Description |
| :--- | :--- |
| [index.js](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/index.js) | Server entry point with Express, CORS, health check, and route handlers |
| [.env](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/.env) | Database connection credentials & port configuration |
| [schema.sql](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/schema.sql) | Complete SQL DDL script for creating `Leads` and `LeadsEmail` tables |
| [src/config/db.js](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/src/config/db.js) | Connection pool & `mssql` query handler |
| [src/controllers/leadsController.js](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/src/controllers/leadsController.js) | Controller logic for Leads (CRUD, pagination, status update) |
| [src/controllers/leadsEmailController.js](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/src/controllers/leadsEmailController.js) | Controller logic for email sequence tracking & status updates |
| [src/routes/leadsRoutes.js](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/src/routes/leadsRoutes.js) | Route declarations for `/api/leads` |
| [src/routes/leadsEmailRoutes.js](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/src/routes/leadsEmailRoutes.js) | Route declarations for `/api/leads-email` |
| [src/scripts/initDb.js](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/src/scripts/initDb.js) | Script to automatically run `schema.sql` against your database |

---

## 🛠️ How to Use & Run the Backend

### Step 1: Configure Your Database Credentials
Open the [.env](file:///c:/Users/Vaishnavi%20Mali/OneDrive%20-%20FUTURRIZON%20TECHNOLOGIES/Desktop/emailAutomate/.env) file and update the variables with your SQL Server settings:

```env
PORT=5000

DB_USER=sa                      # Your SQL Server username
DB_PASSWORD=YourPasswordHere    # Your SQL Server password
DB_SERVER=localhost             # Host (e.g. localhost or IP)
DB_NAME=EmailAutomateDB         # Database Name
DB_PORT=1433                    # SQL Server Port

DB_ENCRYPT=false                # Set true for Azure SQL
DB_TRUST_SERVER_CERTIFICATE=true # Set true for local self-signed certs
```

> [!NOTE]
> Make sure the database (e.g. `EmailAutomateDB`) exists in your SQL Server instance before running the initialization script, or set `DB_NAME=master` if creating the DB manually first.

---

### Step 2: Initialize Database Tables
Run the automatic database table creation script:

```bash
npm run init-db
```
This executes `schema.sql` and creates `Leads` and `LeadsEmail` tables if they don't already exist.

---

### Step 3: Start the Backend Server

```bash
npm start
```
The server will start on `http://localhost:5000`.

---

## 📡 API Endpoints & Request Examples

### 1. Health Check
- **URL**: `GET /api/health`
- **Response**:
```json
{
  "status": "ONLINE",
  "database": "CONNECTED",
  "timestamp": "2026-08-05T12:55:00.000Z"
}
```

---

### 2. Leads Endpoints (`/api/leads`)

#### **Create a Lead**
- **Method & Route**: `POST /api/leads`
- **Request Body**:
```json
{
  "Title": "CEO",
  "Email": "john.doe@acme.com",
  "FirstName": "John",
  "LastName": "Doe",
  "CompanyName": "Acme Corp",
  "Department": "Executive",
  "Employees": 150,
  "Industry": "Technology",
  "Website": "https://acme.com",
  "City": "New York",
  "Country": "USA",
  "ProcessingStatus": "New"
}
```
- **Allowed `ProcessingStatus` Values**:
  `'New'`, `'IntroSent'`, `'Followup1Sent'`, `'Followup2Sent'`, `'Replied'`, `'Unsubscribed'`, `'Failed'`

#### **Get All Leads** (with pagination & optional filter)
- **Method & Route**: `GET /api/leads?status=New&page=1&limit=10`
- **Response**:
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

#### **Get Lead details by ID** (includes email history)
- **Method & Route**: `GET /api/leads/1`

#### **Update Lead Information**
- **Method & Route**: `PUT /api/leads/1`
- **Request Body**: (any fields to update, e.g. `"CompanyName": "Acme Inc"`)

#### **Update Lead Processing Status**
- **Method & Route**: `PATCH /api/leads/1/status`
- **Request Body**:
```json
{
  "ProcessingStatus": "IntroSent"
}
```

#### **Delete a Lead**
- **Method & Route**: `DELETE /api/leads/1` (Cascades and deletes associated `LeadsEmail` records).

---

### 3. Leads Email Tracking Endpoints (`/api/leads-email`)

#### **Create / Log Email Entry**
- **Method & Route**: `POST /api/leads-email`
- **Request Body**:
```json
{
  "LeadId": 1,
  "LeadEmail": "john.doe@acme.com",
  "Sequence": 1,
  "EmailType": "Introduction",
  "Status": "Pending",
  "EmailContent": "Hi John, following up on our software demo..."
}
```
- **Allowed `EmailType`**: `'Introduction'`, `'Followup1'`, `'Followup2'`
- **Allowed `Status`**: `'Pending'`, `'Sent'`, `'Opened'`, `'Clicked'`, `'Replied'`, `'Unsubscribed'`, `'Failed'`

#### **Get Pending Emails to Send** (for email dispatch workers)
- **Method & Route**: `GET /api/leads-email/pending?limit=20`

#### **Get All Email Logs for a Specific Lead**
- **Method & Route**: `GET /api/leads-email/lead/1`

#### **Update Email Status / Error Log**
- **Method & Route**: `PATCH /api/leads-email/1/status`
- **Request Body**:
```json
{
  "Status": "Sent",
  "RetryCount": 0,
  "ErrorMessage": null
}
```

---

## 🧪 Quick Test using `curl` (PowerShell / Terminal)

Once your server and database are running:

```powershell
# 1. Health check
curl http://localhost:5000/api/health

# 2. Add lead
curl -X POST http://localhost:5000/api/leads `
  -H "Content-Type: application/json" `
  -d '{"Title":"CTO", "Email":"jane@tech.com", "FirstName":"Jane", "LastName":"Smith"}'

# 3. Get leads
curl http://localhost:5000/api/leads
```
