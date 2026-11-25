# Phase 13 Test Report

Date: 2026-09-25

## Result

Phase 13 passed. The backend API matrix, MongoDB connection, frontend build, frontend lint, browser session checks, protected routes, logout, and responsive layout checks completed successfully.

## Verification Matrix

| # | Check | Result |
|---:|---|---|
| 1 | Backend server | Passed: server started on port 5000 |
| 2 | MongoDB connection | Passed: Mongoose connected successfully |
| 3 | Registration | Passed: `201` |
| 4 | Duplicate registration | Passed: `409` |
| 5 | Login | Passed: `200` |
| 6 | Wrong password | Passed: `401` |
| 7 | JWT | Passed: valid token authenticated; invalid token returned `401` |
| 8 | Protected routes | Passed: missing token returned `401` |
| 9 | Admin routes | Passed: normal user returned `403`; admin access succeeded |
| 10 | Movie CRUD | Passed: create, read, update, and delete |
| 11 | Movie search | Passed: matching results returned |
| 12 | Booking | Passed: confirmed booking created |
| 13 | Duplicate seat booking | Passed: duplicate seats returned `400`; occupied seats returned `409` |
| 14 | Seat availability | Passed: confirmed seats returned |
| 15 | My bookings | Passed: user received only their bookings |
| 16 | Booking ownership | Passed: another user received `404` |
| 17 | Booking update | Passed: owned booking updated and conflicts rechecked |
| 18 | Booking cancellation | Passed: booking changed to `cancelled` |
| 19 | Cancelled seat reuse | Passed: cancelled seat became available again |
| 20 | Booking statistics | Passed: admin received totals and confirmed revenue |
| 21 | Admin user list | Passed: admin access succeeded and passwords were excluded |
| 22 | Frontend refresh | Passed: authenticated user remained signed in after refresh |
| 23 | Logout | Passed: session cleared and protected navigation redirected to `/login` |
| 24 | Responsive UI | Passed: 390px viewport had no horizontal overflow |
| 25 | Invalid IDs | Passed: invalid movie and booking IDs returned `400` |
| 26 | API errors | Passed: missing fields returned `400` |
| 27 | CORS | Passed: preflight returned `204` |
| 28 | Environment variables | Passed: backend `.env` and client `VITE_API_URL` loaded correctly |

## Required Contract Checks

- No `req.user.userId` references found.
- Booking controllers use `req.user._id`.
- `GET /api/auth/me` returns `{ user: ... }` without a password.
- Booking route order is `/stats`, `/seats/:movieId/:show`, then `/:id`.
- Axios attaches the bearer token centrally through its request interceptor.

## Bugs Fixed

1. Added the ignored local `client/.env` with `VITE_API_URL=http://localhost:5000/api`. Without it, Vite proxied `/api` to the frontend and Home attempted to render an HTML response as a movie array.
2. Hardened `movieService.js` so malformed movie-list responses become empty arrays instead of causing `.map` render crashes.
3. Fixed the admin dashboard catalogue count while its initial movie request is loading.
4. Restored the movie delete URL after the Axios interceptor refactor.

## Final Validation Commands

```powershell
cd "c:\Users\YTC CHINTAPALLI\Desktop\movie booking\client"
npm run lint
npm run build
```

Temporary Phase 13 test records were removed from MongoDB after verification.
