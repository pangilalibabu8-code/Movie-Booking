# Phase 7: Postman Testing Plan

## Setup

1. Start MongoDB.
2. Start the backend:

```powershell
cd "c:\Users\YTC CHINTAPALLI\Desktop\movie booking\server"
npm run dev
```

3. Import `Movie Ticket Booking API.postman_collection.json` into Postman.
4. Set collection variables:
   - `baseUrl`: `http://localhost:5000`
   - `userEmail`: a new user email for this run
   - `userPassword`: at least six characters
   - `adminEmail`: an existing manually created admin email
   - `adminPassword`: that admin's password
5. Run requests in folder order. The collection stores `userToken`, `adminToken`, `movieId`, and `bookingId` automatically.

## Authorization Rules

- Public: register, login, movie list, movie details, movie search.
- Authenticated user: me, create/list/read/update/cancel own bookings, seat availability.
- Admin: create/update/delete movies, booking statistics, user list.
- Send protected requests with `Authorization: Bearer <token>`.
- Send JSON requests with `Content-Type: application/json`.

## Request Catalog

### 01 Authentication

| Request | Method and URL | Headers | Body | Expected | Negative test |
|---|---|---|---|---|---|
| Register User | `POST /api/auth/register` | `Content-Type: application/json` | `name`, `email`, `password`; an attempted `role=admin` is ignored | `201`; token and user with role `user` | Missing name/email/password: `400`; duplicate email: `409`; short password: `400` |
| Login User | `POST /api/auth/login` | `Content-Type: application/json` | Valid email and password | `200`; token and safe user | Wrong password: `401`; missing fields: `400` |
| Login Admin | `POST /api/auth/login` | `Content-Type: application/json` | Existing admin credentials | `200`; token with admin user | Wrong password: `401` |
| Current User | `GET /api/auth/me` | Bearer user token | None | `200`; `{ user: ... }` without password | Missing token: `401`; invalid/expired token: `401` |
| List Users | `GET /api/auth/users` | Bearer admin token | None | `200`; users without passwords | User token: `403`; missing token: `401` |

### 02 Movies

| Request | Method and URL | Headers | Body | Expected | Negative test |
|---|---|---|---|---|---|
| Create Movie | `POST /api/movies` | Bearer admin token, JSON | Valid movie fields | `201`; created movie and `_id` | User token: `403`; missing required field: `400`; invalid status: `400` |
| List Movies | `GET /api/movies` | None | None | `200`; array | Server/database failure: `500` |
| Get Movie | `GET /api/movies/:id` | None | None | `200`; movie object | Invalid ID: `400`; unknown ID: `404` |
| Search Movies | `GET /api/movies/search?q=keyword` | None | None | `200`; matching array | Missing `q`: `400` |
| Update Movie | `PUT /api/movies/:id` | Bearer admin token, JSON | Fields to update | `200`; updated movie | User token: `403`; invalid ID: `400`; unknown ID: `404` |
| Delete Movie | `DELETE /api/movies/:id` | Bearer admin token | None | `200`; success message | User token: `403`; invalid ID: `400`; unknown ID: `404` |

### 03 Bookings

| Request | Method and URL | Headers | Body | Expected | Negative test |
|---|---|---|---|---|---|
| Create Booking | `POST /api/bookings` | Bearer user token, JSON | `movie`, `show`, `seats`, `totalAmount` | `201`; confirmed booking | Missing token: `401`; invalid movie: `400/404`; duplicate seats: `400`; occupied seats: `409` |
| List Own Bookings | `GET /api/bookings` | Bearer user token | None | `200`; only current user's bookings | Missing/invalid token: `401` |
| Get Own Booking | `GET /api/bookings/:id` | Bearer user token | None | `200`; own booking | Invalid ID: `400`; another user's booking: `404` |
| Update Own Booking | `PUT /api/bookings/:id` | Bearer user token, JSON | New show/seats/amount | `200`; updated booking | Another user's booking: `404`; cancelled booking: `400`; occupied seats: `409` |
| Cancel Own Booking | `DELETE /api/bookings/:id` | Bearer user token | None | `200`; status `cancelled` | Another user's booking: `404`; already cancelled: `400` |

### 04 Special APIs

| Request | Method and URL | Headers | Body | Expected | Negative test |
|---|---|---|---|---|---|
| Seat Availability | `GET /api/bookings/seats/:movieId/:show` | Bearer user token | None | `200`; confirmed seat array | Missing token: `401`; invalid movie ID: `400`; unknown movie: `404` |
| Booking Stats | `GET /api/bookings/stats` | Bearer admin token | None | `200`; totals and confirmed revenue | User token: `403`; missing token: `401` |

## Negative Test Matrix

- Missing `Authorization` header on protected routes: expect `401`.
- `Authorization: Bearer invalid-token`: expect `401`.
- Expired JWT: expect `401`.
- Wrong password: expect `401`.
- Duplicate registration email: expect `409`.
- Public registration with `role=admin`: account still has role `user`.
- Normal user calling admin movie writes, `/users`, or `/stats`: expect `403`.
- Duplicate seats in one booking: expect `400`.
- Seat already confirmed for the same movie and show: expect `409`.
- Cancelled booking seats: must not appear in availability and may be booked again.
- Booking belonging to another user: expect `404`.
- Invalid MongoDB IDs: expect `400`.
- Unknown valid IDs: expect `404`.
- Invalid movie status: expect `400`.
- Missing search query: expect `400`.
- Missing booking show or seats: expect `400`.

## Final API Checklist

- [ ] MongoDB is running and backend connects successfully.
- [ ] Root health check returns `200`.
- [ ] Register returns `201` and never creates an admin publicly.
- [ ] Login succeeds for user and admin accounts.
- [ ] `/api/auth/me` returns `{ user }` without a password.
- [ ] User list is admin-only and password-free.
- [ ] Public movie list, details, and search work.
- [ ] Movie create, update, and delete are admin-only.
- [ ] Booking creation requires authentication.
- [ ] Users see only their own bookings.
- [ ] Confirmed duplicate seats are rejected with `409`.
- [ ] Booking updates recheck seat conflicts.
- [ ] Cancellation is a soft delete.
- [ ] Cancelled seats can be booked again.
- [ ] Seat availability excludes cancelled bookings.
- [ ] Booking stats are admin-only.
- [ ] `/stats` and `/seats/:movieId/:show` are declared before `/:id`.
- [ ] Missing, invalid, and expired tokens are rejected.
- [ ] Invalid IDs and missing fields return appropriate errors.
- [ ] No API response exposes a password.
- [ ] Temporary test records are removed after testing.

## Expected Result

A complete Postman collection covers all 17 APIs in four folders, with positive assertions and negative scenarios for public, user, and admin access.
