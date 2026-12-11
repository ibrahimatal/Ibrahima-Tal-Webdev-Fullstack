# Lab 6 — Answers

## Question 1
`bcrypt.compare` finds the salt embedded directly inside the hash string `a` itself. A standard bcrypt hash string has the format `$2b$<cost>$<22-char-salt><31-char-hash>`, so `compare` parses the cost factor and the 22-character salt from `a`, hashes `"senegal2026"` with that exact salt, and checks whether the resulting hash matches.

## Question 2
Without `await`, `bcrypt.compare(...)` returns a pending **`Promise` object** instead of resolving to `true` or `false`. In JavaScript, any object (including a `Promise`) is **truthy** inside an `if (!valid)` check (`!promise` evaluates to `false`), so the login route skips the `401` check and logs the user in with `200 OK` even when the password is wrong.

## Question 3
Returning different messages (e.g., "Email not found" vs. "Wrong password") allows **user enumeration**: an attacker can test a list of email addresses to discover which ones have registered accounts on the platform before launching targeted phishing or brute-force password attacks against valid accounts.

## Question 4
The `Set-Cookie` header contains: `connect.sid=<signed-id>; Path=/; Expires=...; HttpOnly; SameSite=Lax`.
- **`HttpOnly`** blocks JavaScript in the browser (`document.cookie`) from reading the session cookie, protecting the session ID against theft via **Cross-Site Scripting (XSS)**.
- **`SameSite=Lax`** prevents the browser from sending the cookie on cross-site state-changing requests (such as cross-origin `POST` or `DELETE` form submissions/fetches), blocking **Cross-Site Request Forgery (CSRF)** attacks.

## Question 5
Calling `/api/auth/me` after saving `server.js` returns **`401 UNAUTHENTICATED`**. Because `--watch` restarts the Node process and `express-session` uses its default in-memory `MemoryStore`, restarting the server wipes all active sessions (as well as the registered `users` array). In a real application, you fix this by configuring a persistent external session store (such as Redis via `connect-redis` or PostgreSQL via `connect-pg-simple`) alongside a real database.

## Question 6
`ownerId` comes from `req.user.id` on the server (populated by `requireAuth` from the verified session). It must **never** come from `req.body` because a client controls the request body and could spoof another user's ID (impersonation). In the `POST /api/events` route, explicitly constructing the event object with `ownerId: req.user.id` (and ignoring any `body.ownerId` property) makes Fatou's trick fail.

## Question 7
`requireAuth` **must come before** `requireRole("admin")` (`app.get("/api/admin/users", requireAuth, requireRole("admin"), ...)`). If you swap them, `req.user` is still `undefined` when `requireRole` runs, causing `req.user.role` to throw a `TypeError: Cannot read properties of undefined (reading 'role')` (a `500` server crash) instead of cleanly returning `401` or `403`.

## Question 8
`requireRole` only inspects the static role of the authenticated user (`req.user.role === "admin"`), without knowing which specific resource is being targeted. For `DELETE /api/events/:id`, a student is allowed to delete an event **only if they own it** (`event.ownerId === req.user.id`), whereas an admin can delete **any** event—so the route handler must look up the specific event first and check both ownership and role.

## Question 9
If a server could respond with both `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Credentials: true`, **any** malicious website on the internet could make authenticated cross-origin requests using a victim's cookies and read the private response data. Browsers strictly forbid combining wildcard `*` origins with credentials to prevent universal cross-origin data theft.

## Question 10
Because Vite's dev server proxy (`/api -> http://localhost:3000`) forwards API requests on behalf of `http://localhost:5173`, the browser believes both the React frontend and the `/api` endpoints share the **exact same origin** (`http://localhost:5173`). Since same-origin requests do not trigger CORS checks and automatically include cookies by default, neither `cors` headers nor `credentials: "include"` were needed.

## Question 11
Both requests return **`403 FORBIDDEN`** (`403`). Hiding buttons or admin panels in React does **not** protect anything—it is purely cosmetic UX. Any user can bypass the UI using browser DevTools Console, `curl`, or Postman to send raw `DELETE /api/events/e1` or `GET /api/admin/users` HTTP requests directly to the API, so authorization must always be enforced on the server.
