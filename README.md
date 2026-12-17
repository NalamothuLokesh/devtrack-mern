# DevTrack

A lightweight, monochrome-inspired full-stack task and bug tracker built with the MERN stack for small engineering teams.

## Overview

DevTrack provides a focused, zero-bloat workspace for tracking engineering tasks and bugs without the overhead of authentication, complex workflows, or heavy third-party UI frameworks. Teams can create tasks with priority levels, filter by status or priority, update task progress inline, and remove completed or obsolete items.

---

## Features & Functionality

- **Task & Bug Creation**: Add tasks with a required title (up to 80 characters), optional description (up to 300 characters), and priority (`Low`, `Medium`, `High`).
- **Inline Validation**: Prevents empty or whitespace-only titles on both the client and server, with clear feedback.
- **Live Status Updates**: Switch any task between `Todo`, `In Progress`, and `Done` directly from its card via `PUT /api/tasks/:id`.
- **Server-Side Filtering**: Filter tasks by Status (`All`, `Todo`, `In Progress`, `Done`) and Priority (`All`, `Low`, `Medium`, `High`), sorted newest-first.
- **Task Deletion**: Remove tasks cleanly with `DELETE /api/tasks/:id`.
- **Resilient Error Handling**: Displays a non-intrusive error banner with a retry option if the backend is offline or returns an error, plus dedicated loading and empty states.
- **Responsive Design**: Monochrome card layout built with CSS Grid/Flexbox that stacks cleanly on mobile viewports (`<= 680px`).

---

## Technologies Used

### Backend
- **Node.js** (ES Modules)
- **Express.js** — REST API routing and JSON middleware
- **MongoDB & Mongoose** — Document modeling, schema validation, and timestamps
- **CORS** — Cross-origin resource sharing for local Vite dev server
- **dotenv** — Environment variable configuration
- **nodemon** (dev) — Auto-reload during local development

### Frontend
- **React 19** (bundled with **Vite**)
- **Axios** — Centralized HTTP client
- **Plain CSS** — Custom responsive monochrome styling

---

## Application Architecture

```text
devtrack-mern/
├── backend/
│   ├── config/
│   │   └── db.js            # Async Mongoose connection helper
│   ├── models/
│   │   └── Task.js          # Task schema with validation & timestamps
│   ├── routes/
│   │   └── taskRoutes.js    # REST endpoints for /api/tasks
│   ├── .env                 # Local environment config (gitignored)
│   ├── .env.example         # Sample environment variables
│   ├── package.json         # ES Module config and npm scripts
│   └── server.js            # Express app entry point & health check
├── frontend/
│   ├── src/
│   │   ├── api.js           # Axios instance & API helper functions
│   │   ├── App.jsx          # Main UI, state management, and form/filter logic
│   │   ├── App.css          # Monochrome responsive layout styles
│   │   └── main.jsx         # React root mount
│   ├── index.html           # Vite HTML entry point
│   ├── vite.config.js       # Vite + React plugin configuration
│   └── package.json         # Frontend dependencies and Vite scripts
├── .gitignore
└── README.md
```

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API health check |
| `GET` | `/api/tasks` | List tasks sorted by `createdAt` desc (supports `?status=` and `?priority=`) |
| `POST` | `/api/tasks` | Create a new task (`201` on success, `400` on validation error) |
| `PUT` | `/api/tasks/:id` | Update a task (`400` invalid ObjectId/validation, `404` if missing) |
| `DELETE` | `/api/tasks/:id` | Delete a task (`400` invalid ObjectId, `404` if missing) |

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested on v22.x)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd devtrack-mern
```

### 2. Configure the backend
```bash
cd backend
cp .env.example .env
npm install
```
Update `backend/.env` if you use a custom port or remote MongoDB URI:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devtrack
```

### 3. Configure the frontend
```bash
cd ../frontend
npm install
```
*(Optional)* Set `VITE_API_URL` in `frontend/.env` if your backend is not running at `http://localhost:5000/api`.

---

## Running Locally

Open two terminal windows from the project root:

### Start the Backend
```bash
cd backend
npm run dev
```
The API will be available at `http://localhost:5000`.

### Start the Frontend
```bash
cd frontend
npm run dev
```
Open the local Vite URL shown in the terminal (typically `http://localhost:5173`).

---

## Known Limitations

- **No Authentication**: Built intentionally for trusted local or small-team environments without user accounts or role-based access control.
- **No Pagination or Search**: All matching tasks are returned in a single list; large backlogs (hundreds of tasks) would benefit from pagination or text search.
- **Single-User Optimism**: Updates are fetched/applied per action without WebSocket real-time sync across multiple open browser tabs.
- **No Task Editing Modal**: Priority, title, and description cannot be edited inline after creation (only `status` updates inline via the card dropdown).

---

## Screenshots & Demo

### Dashboard View
![DevTrack Dashboard](screenshots/dashboard.png)

### Active Filters View
![DevTrack Active Filters](screenshots/Active%20Filters.png)

### API Response (`GET /api/tasks`)
![DevTrack API Response](screenshots/API-Response.png)

---

## AI Development Experience (Code0 VS Code Extension)

This section documents 4 development activities completed with the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0), including how Code0 helped, what was independently verified, and the final outcome.

### 1. Schema Validation Review
- **How Code0 helped:** Used Code0 to double-check the Mongoose constraints in `backend/models/Task.js` (`trim`, `maxlength` limits of 80/300, and `enum` values for `priority` and `status`). It also flagged that `findByIdAndUpdate` in Mongoose skips schema validators by default, so I added `runValidators: true` on `PUT /api/tasks/:id`.
- **What was independently verified:**
  - Sent `POST /api/tasks` with empty and whitespace-only titles and confirmed it returned `400 Bad Request`.
  - Sent `POST /api/tasks` with an 81+ character title and a 301+ character description and confirmed Mongoose rejected both with `400 Bad Request`.
  - Sent `PUT /api/tasks/:id` with an invalid status value (`"Archived"`) and confirmed `400 Bad Request` instead of silently saving bad data.
- **Final outcome:** Both client-side and server-side validation line up now. Invalid payloads get caught with readable JSON error messages before anything bad reaches MongoDB.

### 2. Invalid ObjectId Handling
- **How Code0 helped:** Audited `PUT /api/tasks/:id` and `DELETE /api/tasks/:id` in `backend/routes/taskRoutes.js` with Code0 to make sure bad route params wouldn't throw an unhandled Mongoose `CastError`. Added `mongoose.Types.ObjectId.isValid(id)` before querying so malformed IDs return `400` and valid-but-missing IDs return `404`.
- **What was independently verified:**
  - Sent `PUT /api/tasks/not-a-valid-id` and got a clean `400` JSON response with no server crash or stack trace leak.
  - Sent `DELETE /api/tasks/000000000000000000000000` (valid 24-character hex format, nonexistent document) and confirmed `404 Not Found`.
- **Final outcome:** Route error handling now clearly separates malformed requests (`400`) from missing records (`404`), keeping the Express server stable and API responses predictable.

### 3. API Layer Separation
- **How Code0 helped:** Used Code0 while refactoring to pull all Axios configuration and request helpers (`fetchTasks`, `createTask`, `updateTask`, `deleteTask`) out of `App.jsx` into `frontend/src/api.js` using `import.meta.env.VITE_API_URL`. That kept `App.jsx` strictly focused on React state, filters, and UI rendering.
- **What was independently verified:**
  - Checked `App.jsx` to confirm there are no hardcoded `localhost:5000` URLs or direct `axios` calls outside `src/api.js`.
  - Checked the browser DevTools Network tab to confirm selecting `All` omits query parameters cleanly (`GET /api/tasks`), while specific filters send `?status=Todo` or `?priority=High`.
- **Final outcome:** The frontend API layer is much cleaner to read and maintain—if the backend URL changes during deployment (for example, pointing to Render), only one environment variable needs to be updated.

### 4. Offline / Error State UX
- **How Code0 helped:** Collaborated with Code0 to tighten up edge-case states in `frontend/src/App.jsx`—specifically inline form validation, loading/empty states, and the top error banner with `Retry` and `Dismiss` buttons so a dropped backend doesn't leave the UI stuck or blank.
- **What was independently verified:**
  - Stopped the backend server and refreshed the frontend; confirmed the error banner appeared and the app recovered after restarting the backend and clicking `Retry`.
  - Submitted the form with an empty/whitespace-only title and confirmed inline validation stopped the request before hitting the API.
  - Tested both empty states and confirmed the UI distinguishes between having no tasks at all versus having zero matches under active filters.
- **Final outcome:** The UI handles offline failures, empty lists, and bad inputs cleanly without forcing a manual page reload.
this is my readme file can u help me with the Code0 section because i need to fill it with my observed results and i dont have any so i need you to generate a humanized and if i need to explain them later i should be able to and also since u know about my projects and my thinking level please generate that section for me 
