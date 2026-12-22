# OnyxView – Furniture Configuration Application

A full-stack furniture customization web application built with **React (Vite)**, **Node.js**, **Express.js**, and **MySQL** using plain JavaScript throughout.

Users can browse a showroom furniture catalog, inspect live finish and scale previews, customize dimensions (Length, Width, Height in mm) and material textures, validate inputs, and persist the latest configuration per furniture item directly in MySQL.

---

## 1. Project Overview

**OnyxView** demonstrates clean, production-style full-stack JavaScript architecture designed for clarity and maintainability:

- **Frontend:** Responsive React showroom interface with catalog cards, interactive configuration editor, live proportional elevation preview, texture swatches, Dashboard overview, and Saved Configurations view.
- **Backend:** Layered Express REST API separating routes, controllers, database pooling, and centralized error handling.
- **Database:** Relational MySQL schema enforcing one latest configuration per furniture item via a `UNIQUE` constraint and `INSERT ... ON DUPLICATE KEY UPDATE`.

No TypeScript, no `localStorage` persistence, and no mock API responses are used.

---

## 2. Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend | React 18 (JSX), Vite 6, CSS3, Axios, React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`) |
| Backend | Node.js, Express.js 4, `mysql2/promise`, `dotenv`, `cors` |
| Database | MySQL 8+ |
| Language | Plain JavaScript (no TypeScript) |

---

## 3. Project Folder Structure

```text
OnyxView/
├── client/
│   ├── public/
│   │   └── images/
│   │       ├── sofa.jpg
│   │       ├── bed.jpg
│   │       ├── wardrobe.jpg
│   │       └── study-table.jpg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── FurnitureList.jsx
│   │   │   ├── FurnitureCard.jsx
│   │   │   ├── FurnitureEditor.jsx
│   │   │   ├── FurniturePreview.jsx
│   │   │   ├── TextureSelector.jsx
│   │   │   ├── DashboardOverview.jsx
│   │   │   └── SavedConfigurations.jsx
│   │   ├── constants/
│   │   │   └── textures.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── furnitureController.js
│   ├── routes/
│   │   └── furnitureRoutes.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── .env.example
│   ├── .gitignore
│   ├── server.js
│   └── package.json
│
├── database/
│   └── schema.sql
│
├── .gitignore
└── README.md
```

---

## 4. Prerequisites and Installation

Make sure you have installed:

- **Node.js** (v18 or newer; tested on v24)
- **npm** (included with Node.js)
- **MySQL Server** (v8.0+ or v8.4+)

Install backend and frontend dependencies using Windows PowerShell:

```powershell
# From the OnyxView root folder
cd server
npm install

cd ..\client
npm install
```

---

## 5. MySQL Database Creation and Setup

The schema script `database/schema.sql` creates the `onyxview` database, both tables (`furniture` and `configurations`), and seeds the 4 initial furniture records idempotently.

Run it using the MySQL CLI in Windows PowerShell:

```powershell
# If mysql is on your PATH:
mysql -u root -p -e "source C:/path/to/OnyxView/database/schema.sql"

# Or using the default MySQL Server 8.4 installation path on Windows:
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p < .\database\schema.sql
```

In PowerShell 5.1, `<` redirection is not supported directly; use `Get-Content` piped to `mysql.exe` instead:

```powershell
Get-Content .\database\schema.sql -Raw | & "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p
```

You can also open `database/schema.sql` inside **MySQL Workbench** and execute the entire script.

---

## 6. Configure `server/.env`

Copy the example environment file and enter your local MySQL credentials:

```powershell
cd server
Copy-Item .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_ACTUAL_MYSQL_PASSWORD
DB_NAME=onyxview
```

> **Security Note:** `server/.env` is listed in `.gitignore` and must never be committed to version control.

---

## 7. Start the Backend Server

From the `server/` directory:

```powershell
cd server
npm start
```

Or with automatic reload during development:

```powershell
npm run dev
```

Expected console output:

```text
Connected to MySQL database "onyxview" on localhost:3306
OnyxView server running at http://localhost:5000
```

---

## 8. Start the Frontend Application

Open a second PowerShell terminal in the `client/` directory:

```powershell
cd client
npm run dev
```

Vite serves the app at **http://localhost:5173** and proxies `/api/*` requests directly to **http://localhost:5000**.

To build for production:

```powershell
cd client
npm run build
```

---

## 9. API Endpoints & Sample Requests

Base URL: `http://localhost:5000/api`

### `GET /api/health`
Verifies Express API and MySQL database connectivity.

### `GET /api/furniture`
Retrieves all furniture products.

Sample response (`200 OK`):

```json
{
  "success": true,
  "count": 4,
  "data": [
    { "id": 1, "name": "Sofa", "length": 2100, "width": 900, "height": 850 },
    { "id": 2, "name": "Bed", "length": 2050, "width": 1600, "height": 950 },
    { "id": 3, "name": "Wardrobe", "length": 1800, "width": 600, "height": 2100 },
    { "id": 4, "name": "Study Table", "length": 1200, "width": 600, "height": 750 }
  ]
}
```

### `GET /api/furniture/:id`
Retrieves a specific furniture product. Returns `400` for invalid IDs and `404` if not found.

### `GET /api/configurations`
Retrieves all saved configurations joined with furniture names (used by the Dashboard and Saved Configurations views).

### `GET /api/configurations/:furnitureId`
Retrieves the latest saved configuration for a product.
- Returns `200 OK` with `data: null` if the furniture item exists but has no saved configuration yet.
- Returns `400 Bad Request` if `furnitureId` is not a positive integer.
- Returns `404 Not Found` if `furnitureId` does not exist in the `furniture` table.

### `POST /api/configurations`
Saves a new configuration or updates the existing row using `INSERT ... ON DUPLICATE KEY UPDATE`.

Sample request:

```powershell
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:5000/api/configurations" `
  -ContentType "application/json" `
  -Body '{"furnitureId":1,"length":2200,"width":950,"height":880,"texture":"Walnut Wood"}'
```

Validation rules:
- `furnitureId` must be a positive integer referencing an existing row in `furniture`.
- `length`, `width`, `height` must be positive whole numbers between `1` and `10000` (mm).
- `texture` must be one of: `Natural Oak`, `Walnut Wood`, `White Matte`, `Black Matte`, `Grey Fabric`, `Beige Fabric`.

---

## 10. Database Structure

### Table: `furniture`

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `length` | `INT` | `NOT NULL` |
| `width` | `INT` | `NOT NULL` |
| `height` | `INT` | `NOT NULL` |

### Table: `configurations`

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` |
| `furniture_id` | `INT` | `NOT NULL`, `UNIQUE`, `FOREIGN KEY` → `furniture(id)` |
| `length` | `INT` | `NOT NULL` |
| `width` | `INT` | `NOT NULL` |
| `height` | `INT` | `NOT NULL` |
| `texture` | `VARCHAR(100)` | `NOT NULL` |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` |

Because `furniture_id` has a `UNIQUE` constraint, MySQL guarantees only **one latest saved configuration per product**. Re-saving updates the existing record instead of inserting duplicates.

---

## 11. Application Data Flow

1. **Initial Load:** React mounts `App.jsx` and calls `GET /api/furniture` and `GET /api/configurations` via Axios (`client/src/services/api.js`).
2. **Database Read:** Express routes delegate to `furnitureController.js`, which runs parameterized SQL queries via `mysql2/promise` connection pool (`server/config/db.js`).
3. **Product Selection:** Clicking a furniture card calls `GET /api/configurations/:furnitureId`. If a saved record exists, its values populate the form; otherwise catalog defaults and `Natural Oak` are loaded.
4. **Live Preview:** Editing Length, Width, Height, or clicking a texture swatch updates React state and immediately refreshes both the Studio Photo finish preview and the proportional SVG elevation diagram.
5. **Save Configuration:** Clicking **Save Configuration** validates inputs in React, sends `POST /api/configurations` via Axios, validates again on the server, executes `INSERT ... ON DUPLICATE KEY UPDATE` in MySQL, refreshes the UI state, and displays a success banner.
6. **Page Refresh:** Reloading the browser re-fetches directly from MySQL via Express, proving genuine database persistence.

---

## 12. Features Implemented

- Furniture catalog with studio product imagery for **Sofa**, **Bed**, **Wardrobe**, and **Study Table**
- Highlighted selected product card with `Saved` / `Default` badges
- Editable Length, Width, and Height (mm) inputs with client & server validation
- Six visual texture/skin swatches: **Natural Oak**, **Walnut Wood**, **White Matte**, **Black Matte**, **Grey Fabric**, **Beige Fabric**
- Dual preview modes: tinted **Studio Photo** preview + live proportional **Elevation** blueprint diagram
- Persistent save & upsert (`INSERT ... ON DUPLICATE KEY UPDATE`) to MySQL
- Reset to Default button
- Working **Dashboard** overview and **Saved Configurations** browser synced from MySQL
- Loading states, skeletons, and clear success/error/info notifications
- Responsive layout with mobile navigation drawer
