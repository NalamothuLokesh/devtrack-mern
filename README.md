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
├── screenshots/             # Dashboard, filter, and API response captures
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
git clone https://github.com/NalamothuLokesh/devtrack-mern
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

This section documents 4 development activities completed with the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0), including how it helped, what I verified myself, and the final result.

### 1. Schema Validation Review
- **How Code0 helped:** Reviewed the Mongoose rules in `backend/models/Task.js` (`trim`, `maxlength` limits of 80 for `title` and 300 for `description`, and `enum` values for `priority` and `status`). It also highlighted that Mongoose's `findByIdAndUpdate` skips schema validators by default unless `{ new: true, runValidators: true }` is passed in `PUT /api/tasks/:id`.
- **What was independently verified:**
  - Tested `POST /api/tasks` with whitespace-only, 81-character titles, and 301-character descriptions; confirmed `400` responses with `"Task title is required"`, `"Task title cannot exceed 80 characters"`, and `"Description cannot exceed 300 characters"`.
  - Tested `PUT /api/tasks/:id` with an invalid status (`"Archived"`) and confirmed it returned `400` (`"Status must be Todo, In Progress, or Done"`).
- **Final outcome:** Client and server rules match, and bad payloads are rejected with clear JSON messages before reaching MongoDB.

### 2. Invalid ObjectId Handling
- **How Code0 helped:** Checked `PUT /api/tasks/:id` and `DELETE /api/tasks/:id` in `backend/routes/taskRoutes.js` to avoid unhandled Mongoose `CastError` crashes on malformed IDs by validating `mongoose.Types.ObjectId.isValid(id)` before querying.
- **What was independently verified:**
  - Sent `PUT /api/tasks/not-a-valid-id` and confirmed a `400` response (`{"message":"Invalid task ID"}`) without crashing the server.
  - Sent `DELETE /api/tasks/000000000000000000000000` (valid 24-hex format, no matching record) and confirmed a `404` response (`{"message":"Task not found"}`).
- **Final outcome:** Malformed IDs (`400`) and missing records (`404`) return consistent JSON errors while keeping the API server stable.

### 3. API Layer Separation
- **How Code0 helped:** Helped separate Axios setup and endpoint helpers (`fetchTasks`, `createTask`, `updateTask`, `deleteTask`) into `frontend/src/api.js` using `import.meta.env.VITE_API_URL`, keeping `frontend/src/App.jsx` focused on React state and UI rendering.
- **What was independently verified:**
  - Reviewed `App.jsx` to confirm all requests go through `src/api.js` with no hardcoded backend URLs.
  - Verified `fetchTasks` omits `"All"` values from query params while `GET /api/tasks?status=In%20Progress&priority=Medium` filters tasks accurately on the backend.
- **Final outcome:** Switching between local and deployed API URLs only requires changing `VITE_API_URL`, and the React component stays clean and readable.

### 4. Offline / Error UX & Atlas Connection Debugging
- **How Code0 helped:** Assisted in structuring `getErrorMessage`, inline form validation, per-row busy states (`busyTaskIds`), and the dismissible `Retry` error banner in `frontend/src/App.jsx`, as well as diagnosing a local DNS SRV timeout (`ERROR_TIMEOUT`) when connecting to MongoDB Atlas with `mongodb+srv://`.
- **What was independently verified:**
  - Confirmed `App.jsx` blocks empty/whitespace title submissions inline before sending an API call and displays distinct empty states for an empty list vs. filtered zero matches.
  - Verified DNS SRV resolution timed out on the local default DNS while `8.8.8.8` resolved the shard hosts, and confirmed switching to the non-SRV `mongodb://` URI in `backend/.env` connected cleanly to Atlas (`ac-rdzzt2x-shard-00-00.pcesrbx.mongodb.net`).
- **Final outcome:** Both the frontend error states and the MongoDB Atlas connection work reliably on the local network without blocking user workflows.
