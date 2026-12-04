# JobsHub

JobsHub is a web-based job marketplace for connecting people looking for work with clients who need jobs done. It has a React single-page frontend, a PHP JSON API, and a MySQL/MariaDB database.

## What the project does

### Workers

- Create an account as a worker.
- Browse job listings.
- Search by job title or location and filter by category.
- Apply for a job and view application statuses.
- View dashboard counts for available jobs, applications, and accepted applications.

### Clients

- Create an account as a client.
- Post job listings with a title, category, description, payment in UGX, location, duration, deadline, and required skills.
- View, edit, and delete job listings.

### Administrators

- View platform counts and a basic report of users and jobs.
- View and add users, and delete users.
- View and delete job listings.

## Technology

- **Frontend:** React 19, React Router, Vite, and Lucide icons.
- **Backend:** PHP endpoints that return JSON.
- **Database:** MySQL/MariaDB, accessed through PHP's `mysqli` extension.
- **Local environment:** XAMPP provides Apache, PHP, MySQL/MariaDB, and phpMyAdmin.

## Project layout

```text
website/
├── backend/                 PHP API and database dump
│   ├── db_connect.php       MySQL connection
│   └── jobs_hub_db.sql      Database schema and preloaded records
├── public/                  Static public assets and Apache rewrite rules
├── src/
│   ├── App.jsx              Routes, screens, and API calls
│   ├── App.css              Application styles
│   ├── index.css            Global styles
│   └── assets/              Images and frontend assets
├── .env.example             Example frontend API configuration
├── index.html               Vite HTML entry point
├── package.json             Dependencies and npm scripts
└── vite.config.js           Vite and production base-path configuration
```

## Run locally with XAMPP

### 1. Start XAMPP services

Open the XAMPP Control Panel and start **Apache** and **MySQL**.

The project is expected at:

```text
C:\xampp\htdocs\website
```

Apache serves the PHP API from:

```text
http://localhost/website/backend
```

The PHP API runs through Apache; it does not need a separate PHP server command.

### 2. Create and import the database

1. Open [phpMyAdmin](http://localhost/phpmyadmin).
2. Create a database named `jobs_hub_db`.
3. Select that database and import [`backend/jobs_hub_db.sql`](./backend/jobs_hub_db.sql).
4. Confirm the connection settings in [`backend/db_connect.php`](./backend/db_connect.php). The current defaults are host `localhost`, user `root`, and an empty password.

The SQL dump creates the tables and includes preloaded records. Review or replace those records before using the database in a shared or production environment.

### 3. Install frontend dependencies

In PowerShell:

```powershell
cd C:\xampp\htdocs\website
npm install
```

### 4. Configure the API URL (optional)

The frontend defaults to `http://localhost/website/backend`. To override it, copy `.env.example` to `.env.local` and set `VITE_API_URL`:

```powershell
Copy-Item .env.example .env.local
```

For the default XAMPP folder, `.env.local` should contain:

```dotenv
VITE_API_URL=http://localhost/website/backend
```

Restart Vite after changing environment variables. `.env.local` is ignored by Git; do not commit local credentials or secrets.

### 5. Start the frontend

```powershell
npm run dev
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). The app redirects to the login page.

## Application pages

| Route | Purpose |
| --- | --- |
| `/login` | Sign in |
| `/register` | Create a worker or client account |
| `/worker` | Browse, search, filter, and apply for jobs |
| `/worker/applications` | View the worker's applications and statuses |
| `/worker/messages` | Messages placeholder screen |
| `/client` | Client dashboard and recent job listings |
| `/client/jobs` | Manage job listings |
| `/client/jobs/:id` | Edit a job listing |
| `/client/post` | Create a job listing |
| `/client/messages` | Messages placeholder screen |
| `/admin` | Administrative overview |
| `/admin/users` | Add and manage users |
| `/admin/jobs` | Manage job listings |
| `/admin/reports` | Basic platform counts |

Routes other than login and registration redirect to the login screen if there is no user profile stored in the browser.

## PHP API endpoints

The frontend sends requests to `VITE_API_URL` and expects JSON responses. The available PHP endpoints are:

| Endpoint | Purpose |
| --- | --- |
| `login.php` | Sign in |
| `register.php` | Register a worker or client |
| `get_jobs.php` | List jobs |
| `get_job.php` | Get a job by ID |
| `post_job.php` | Create a job |
| `update_job.php` | Update a job |
| `delete_job.php` | Delete a job |
| `apply_job.php` | Submit a job application |
| `get_applications.php` | Get applications |
| `get_worker_applications.php` | Get applications for a worker |
| `get_worker_applications_details.php` | Get worker application details |
| `update_application.php` | Update an application |
| `admin_manage_data.php` | Get user or job data for administration |
| `admin_get_users.php` | Get users |
| `admin_add_user.php` | Add a user |
| `admin_delete_user.php` | Delete a user |
| `get_conversations.php` | Get message conversations |
| `get_messages.php` | Get messages |
| `send_message.php` | Send a message |

## Database

The SQL dump defines four main tables:

- **`users`** — account profile, role (`worker`, `client`, or `admin`), and password hash.
- **`jobs`** — listing details, client reference, payment, deadline, and status.
- **`applications`** — worker/job relationship, application status, and submission time. A worker can apply to a given job once.
- **`messages`** — messages associated with a job, sender, and recipient.

The schema includes indexes and foreign-key relationships. Deleting a job or user may cascade to related applications or messages according to those constraints.

## npm scripts

Run these commands from the project directory:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

There is currently no test script configured in `package.json`.

## Build and deployment notes

- The Vite production base path is configured as `/JobsHub/` in [`vite.config.js`](./vite.config.js), and [`public/.htaccess`](./public/.htaccess) rewrites client-side routes for that path. Change both if deploying the frontend under a different URL path.
- Set `VITE_API_URL` to the PHP API's publicly reachable URL before building for deployment. The local default points to `http://localhost/website/backend` and will not work for other users' computers.
- The frontend stores the signed-in user profile in `localStorage`; its route checks are client-side. Before public deployment, implement server-side authentication and authorization for API actions.
- The PHP API currently allows cross-origin requests broadly, and the login endpoint contains a hard-coded administrator check. Configure trusted origins, remove development-only credentials, and use production-safe error handling before exposing the API publicly.
- Use a dedicated database account with a strong password in production instead of the local XAMPP defaults.

## Current implementation notes

- The worker browsing, applications, client job forms, and administrator screens call the PHP API.
- The worker and client message routes currently show placeholder screens. PHP message endpoints exist, but those screens are not yet connected to them.
- Some dashboard values are summaries or placeholders rather than complete reporting workflows.
