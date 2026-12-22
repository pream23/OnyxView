# OnyxView – Furniture Configuration Application

A full-stack web application that allows users to browse furniture, customize its dimensions and textures, and save configurations in a MySQL database.

## Project Overview

**OnyxView** is a furniture configuration application developed using React, Node.js, Express.js, and MySQL.

Users can select furniture items such as sofas, beds, wardrobes, and study tables, modify their dimensions, choose different textures, and save their customized configurations.

The application communicates with a backend REST API to store and retrieve configuration data from the MySQL database.

## Features

- **Furniture Catalog:** Browse different furniture items, including Sofa, Bed, Wardrobe, and Study Table.
- **Dimension Customization:** Modify furniture length, width, and height.
- **Texture Selection:** Choose from available furniture textures.
- **Furniture Preview:** View the selected furniture and its configuration.
- **Save Configuration:** Save customized furniture configurations to the database.
- **Retrieve Configuration:** Load previously saved configurations.
- **Persistent Storage:** Configuration data remains available after refreshing the application.
- **Dashboard:** View furniture and configuration information.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| JavaScript | Application logic |
| Vite | Frontend development and build tool |
| Axios | HTTP communication with backend |
| CSS | Styling and layout |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MySQL | Database management |
| mysql2 | MySQL connectivity |
| Git & GitHub | Version control and source code hosting |

## Project Architecture

The application follows a client-server architecture.

```text
                 ONYXVIEW
                    |
          +---------+---------+
          |                   |
     React Frontend       Express Backend
          |                   |
       Axios API          REST API Routes
          |                   |
          |               Controllers
          |                   |
          +--------------> MySQL
                              |
                         Configurations
                         Furniture Data
```

### Application Flow

1. The user opens the React application.
2. React requests furniture information from the backend.
3. Express processes the API request.
4. The backend retrieves furniture data from MySQL.
5. The user selects furniture and modifies its dimensions or texture.
6. Axios sends the updated configuration to the backend.
7. The backend validates and stores the configuration in MySQL.
8. Saved configurations can be retrieved when requested.

## Project Structure

```text
OnyxView/
│
├── client/
│   ├── public/
│   │   └── images/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardOverview.jsx
│   │   │   ├── FurnitureCard.jsx
│   │   │   ├── FurnitureEditor.jsx
│   │   │   ├── FurnitureList.jsx
│   │   │   ├── FurniturePreview.jsx
│   │   │   ├── SavedConfigurations.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── TextureSelector.jsx
│   │   │
│   │   ├── constants/
│   │   │   └── textures.js
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── furnitureController.js
│   │
│   ├── middleware/
│   │   └── errorHandler.js
│   │
│   ├── routes/
│   │   └── furnitureRoutes.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── database/
│   └── schema.sql
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

## Database Design

The application uses MySQL with the database name:

`onyxview`

It contains two main tables:

### 1. furniture

Stores the available furniture items and their default dimensions.

| Column | Description |
|---|---|
| id | Unique furniture ID |
| name | Furniture name |
| length | Furniture length |
| width | Furniture width |
| height | Furniture height |

### 2. configurations

Stores customized furniture configurations, including updated dimensions and texture information.

The configurations table is linked to the furniture table through a foreign key.

The database schema is available in:

`database/schema.sql`

## REST API Endpoints

The backend runs on port `5000`.

Base URL:

`http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/furniture` | Retrieve all furniture items |
| GET | `/furniture/:id` | Retrieve a particular furniture item |
| GET | `/configurations/:furnitureId` | Retrieve saved configuration for furniture |
| POST | `/configurations` | Save or update a furniture configuration |

## Installation and Setup

Follow these steps to run OnyxView locally.

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MySQL Server
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/pream23/OnyxView.git
```

Navigate to the project directory:

```bash
cd OnyxView
```

### Step 2: Set Up the Database

Open MySQL and execute the database schema file.

Alternatively, from the project root in PowerShell, run:

```powershell
Get-Content .\database\schema.sql -Raw | & "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p
```

Enter your MySQL password when prompted.

This creates the `onyxview` database, its tables, and the initial furniture records.

### Step 3: Configure Backend Environment

Navigate to the server folder:

```bash
cd server
```

Install backend dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure your local MySQL connection details in `.env` according to the variable names in `.env.example`.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### Step 4: Start the Backend

From the `server` folder, run:

```bash
npm start
```

Backend URL:

`http://localhost:5000`

The terminal should show a successful MySQL connection and server startup message.

### Step 5: Start the Frontend

Open a second terminal and navigate to the client folder:

```bash
cd client
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

The application should now be running.

## Application Screenshots

### Dashboard

<img width="1908" height="907" alt="image" src="https://github.com/user-attachments/assets/db433c91-ce18-4a30-aa94-ec77a6289c5f" />


### Furniture Editor

<img width="1916" height="890" alt="image" src="https://github.com/user-attachments/assets/20ac34b5-aa9b-4a0b-9e9a-fc3ba14b9af0" />



### Texture Selection

<img width="1906" height="920" alt="image" src="https://github.com/user-attachments/assets/2358916f-770b-4a5e-a6f1-c422686ffd13" />

### Saved Configurations

<img width="1911" height="921" alt="image" src="https://github.com/user-attachments/assets/55a04979-7647-43b2-9533-e0e4f95e1a3e" />


## Testing

The following application workflows have been manually tested:

- [x] Backend server starts successfully.
- [x] MySQL database connection works.
- [x] Furniture records are retrieved from the database.
- [x] Furniture selection works.
- [x] Furniture dimensions can be modified.
- [x] Texture selection works.
- [x] Configurations can be saved.
- [x] Saved configurations can be retrieved.
- [x] Saved configuration data persists after refreshing the browser.

## Future Enhancements

- Interactive 3D furniture visualization.
- More furniture categories and texture options.
- User authentication and individual saved configurations.
- Export customized furniture specifications.
- Improved responsive design.
- Additional customization options.

## Learning Outcomes

Through this project, I gained practical experience in:

- Developing frontend applications using React.
- Building REST APIs using Node.js and Express.js.
- Connecting a React frontend with a backend using Axios.
- Designing relational databases using MySQL.
- Implementing CRUD operations and data persistence.
- Organizing a full-stack project into reusable components and modules.
- Using Git and GitHub for version control.


[OnyxView – GitHub Repository](https://github.com/pream23/OnyxView)
