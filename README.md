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