# Movie Ticket Booking System

A production-style full-stack movie ticket booking application built with the MERN stack. The system supports customer authentication, movie discovery, seat booking, booking management, and protected administration features.

## 1. Project Overview

The Movie Ticket Booking System provides a digital workflow for browsing movies, selecting show times and seats, purchasing tickets, and managing bookings. Administrators manage the movie catalog and review operational statistics.

The project is organized as separate applications:

- `server/`: Node.js and Express REST API
- `client/`: React and Vite single-page application
- MongoDB: persistent database shared through the backend API

## 2. Problem Statement

Manual or fragmented movie booking processes make it difficult for customers to discover available movies, identify open seats, and manage reservations. Cinema administrators also need a secure way to maintain movie information and monitor booking activity.

This system centralizes those workflows in one application with authenticated access, ownership rules, seat conflict prevention, and role-based administration.

## 3. Project Objectives

- Provide secure user registration and login.
- Allow users to browse, search, and inspect movie details.
- Allow users to select shows and seats and create bookings.
- Prevent confirmed seats from being booked twice for the same movie and show.
- Allow users to view, update, and cancel their own bookings.
- Give administrators protected tools for movie management.
- Provide administrator statistics and a user list.
- Keep sensitive configuration in environment variables.
- Validate the complete system with API and user-flow testing.
- Prepare the application for MongoDB Atlas, Render, and Vercel deployment.

## 4. User Roles

### User

- Register and log in.
- View and search public movies.
- View movie details.
- Check seat availability for a movie and show.
- Create bookings using available seats.
- View, update, and cancel only their own bookings.
- View their profile.

### Admin

- Perform all permitted user actions.
- Create, update, and delete movies.
- View booking statistics.
- View the registered user list without exposed passwords.

Public registration always creates a `user` account. The `admin` role is assigned only in a trusted administrative or development environment.

## 5. Functional Requirements

### Authentication

- Register with name, email, and password.
- Reject duplicate email addresses.
- Hash passwords before storage.
- Log in with valid credentials.
- Issue and validate JWT access tokens.
- Return the authenticated profile through a protected endpoint.
- Never return passwords in API responses.

### Movie Catalog

- Publicly list movies.
- Publicly retrieve movie details.
- Publicly search movies by keyword.
- Allow only administrators to create, update, or delete movies.
- Validate movie fields and status values.

### Booking

- Require authentication to create and manage bookings.
- Require a valid movie, show, and one or more seats.
- Reject seats already confirmed for the same movie and show.
- Calculate or validate the booking total.
- Return relevant populated movie and user information where appropriate.
- Allow users to access only their own bookings.
- Cancel bookings without physically deleting records.
- Make cancelled seats available again.

### Administration

- Provide confirmed seat availability for an authenticated user.
- Provide booking totals, status counts, and confirmed revenue to administrators.
- Provide a password-free user list to administrators.

## 6. Non-Functional Requirements

- Use CommonJS in the Node.js backend and JSX/ES modules in React.
- Keep frontend and backend concerns separate.
- Use environment variables for database URLs, ports, JWT secrets, and frontend API URLs.
- Return meaningful HTTP status codes: `400`, `401`, `403`, `404`, `409`, and `500` as appropriate.
- Validate request data at the API boundary.
- Use clear folder ownership and consistent naming.
- Protect administrative routes with authentication and role middleware.
- Avoid exposing passwords, secrets, or internal credentials.
- Support responsive layouts on desktop and mobile.
- Keep the application suitable for local development and cloud deployment.

## 7. Technology Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, React Router, Axios, CSS |
| Backend | Node.js, Express.js, CommonJS |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Middleware | CORS, dotenv, authentication and admin middleware |
| API testing | Postman |
| Backend deployment | Render |
| Frontend deployment | Vercel |
| Database hosting | MongoDB Atlas |

## 8. Database Design

The database uses three primary collections:

- `users`: account identity, credentials, and role.
- `movies`: catalog information and release status.
- `bookings`: user reservations, selected seats, show, amount, and lifecycle status.

Relationships:

- One user can have many bookings.
- One movie can have many bookings.
- Each booking references exactly one user and one movie.
- Seats are stored on a booking and are considered unavailable only while that booking is confirmed.

## 9. User Model

Collection: `users`

| Field | Type | Rules |
|---|---|---|
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, normalized |
| `password` | String | Required, stored as a hash |
| `role` | String | `user` or `admin`; defaults to `user` |
| `createdAt` | Date | Automatic timestamp |
| `updatedAt` | Date | Automatic timestamp |

Passwords must be excluded from public responses.

## 10. Movie Model

Collection: `movies`

| Field | Type | Rules |
|---|---|---|
| `title` | String | Required |
| `description` | String | Required |
| `genre` | String | Required |
| `language` | String | Required |
| `duration` | Number | Required, positive duration |
| `releaseDate` | Date | Required |
| `poster` | String | Optional poster URL |
| `status` | String | `upcoming`, `now_showing`, or `ended` |
| `createdAt` | Date | Automatic timestamp |
| `updatedAt` | Date | Automatic timestamp |

## 11. Booking Model

Collection: `bookings`

| Field | Type | Rules |
|---|---|---|
| `user` | ObjectId | Required reference to `User` |
| `movie` | ObjectId | Required reference to `Movie` |
| `show` | String | Required show identifier or time |
| `seats` | Array of Strings | Required, at least one seat |
| `totalAmount` | Number | Required, non-negative |
| `status` | String | `confirmed` or `cancelled` |
| `createdAt` | Date | Automatic timestamp |
| `updatedAt` | Date | Automatic timestamp |

Only bookings with `status=confirmed` block seats.

## 12. API List

The application exposes exactly these 17 unique REST APIs:

| # | Method | Endpoint | Access |
|---:|---|---|---|
| 1 | `POST` | `/api/auth/register` | Public |
| 2 | `POST` | `/api/auth/login` | Public |
| 3 | `GET` | `/api/auth/me` | Authenticated user |
| 4 | `GET` | `/api/auth/users` | Admin |
| 5 | `POST` | `/api/movies` | Admin |
| 6 | `GET` | `/api/movies` | Public |
| 7 | `GET` | `/api/movies/:id` | Public |
| 8 | `PUT` | `/api/movies/:id` | Admin |
| 9 | `DELETE` | `/api/movies/:id` | Admin |
| 10 | `POST` | `/api/bookings` | Authenticated user |
| 11 | `GET` | `/api/bookings` | Authenticated user's bookings |
| 12 | `GET` | `/api/bookings/:id` | Booking owner |
| 13 | `PUT` | `/api/bookings/:id` | Booking owner |
| 14 | `DELETE` | `/api/bookings/:id` | Booking owner |
| 15 | `GET` | `/api/movies/search` | Public |
| 16 | `GET` | `/api/bookings/seats/:movieId/:show` | Authenticated user |
| 17 | `GET` | `/api/bookings/stats` | Admin |

Booking route order is significant: `/stats` and `/seats/:movieId/:show` must be declared before `/:id`.

## 13. Authentication Flow

1. A visitor submits name, email, and password to the registration endpoint.
2. The server validates the input, checks for an existing email, hashes the password, and creates a `user` account.
3. The server returns safe user information and a JWT.
4. A user submits email and password to the login endpoint.
5. The server compares the submitted password with the stored hash and issues a JWT after success.
6. Protected requests send `Authorization: Bearer <token>`.
7. Authentication middleware verifies the token, loads the user from MongoDB, and assigns the User document to `req.user`.
8. Protected controllers use `req.user._id` for ownership and booking operations.
9. The `/api/auth/me` endpoint returns the authenticated user without a password.
10. Admin middleware checks `req.user.role === 'admin'` after authentication.

## 14. Booking Flow

1. The user opens a movie detail page.
2. The user chooses a show.
3. The frontend requests confirmed seats for that movie and show.
4. The user selects seats that are not disabled.
5. The frontend submits the movie, show, seats, and total amount with a valid JWT.
6. The server verifies the movie, show, and seats.
7. The server checks confirmed bookings for the same movie and show.
8. If a conflict exists, the server returns a conflict response and does not create the booking.
9. Otherwise, the server creates a confirmed booking for `req.user._id`.
10. The user can view the booking in My Bookings.
11. Cancellation changes the status to `cancelled`; it does not delete the record.
12. Cancelled seats no longer block future bookings.

## 15. Admin Flow

1. An administrator logs in with a manually assigned admin account.
2. The JWT authenticates the administrator.
3. Admin middleware protects management endpoints.
4. The administrator creates, edits, or deletes movie records.
5. The administrator views aggregate booking statistics.
6. The administrator views the user list.
7. All admin responses exclude password fields.

## 16. Frontend Pages

| Page | Purpose | Access |
|---|---|---|
| Home | Welcome view and featured movie entry point | Public |
| Login | Authenticate an existing account | Public |
| Register | Create a user account | Public |
| Movies | Browse and search the movie catalog | Public |
| Movie Details | Inspect a selected movie and start booking | Public |
| Bookings | Select show and seats, then create a booking | Authenticated |
| My Bookings | View and cancel personal bookings | Authenticated |
| Profile | View authenticated account details | Authenticated |
| Admin Dashboard | Manage movies and inspect administration data | Admin |

## 17. Backend Folder Structure

```text
server/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── bookingController.js
│   └── movieController.js
├── middleware/
│   ├── adminMiddleware.js
│   └── authMiddleware.js
├── models/
│   ├── Booking.js
│   ├── Movie.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   ├── bookingRoutes.js
│   └── movieRoutes.js
├── .env
├── .gitignore
├── package.json
└── server.js
```

## 18. Frontend Folder Structure

```text
client/
└── src/
    ├── components/
    │   ├── AdminRoute.jsx
    │   ├── MovieCard.jsx
    │   └── ProtectedRoute.jsx
    ├── context/
    │   └── AuthContext.jsx
    ├── pages/
    │   ├── AdminDashboard.jsx
    │   ├── Bookings.jsx
    │   ├── Home.jsx
    │   ├── Login.jsx
    │   ├── MovieDetails.jsx
    │   ├── Movies.jsx
    │   ├── MyBookings.jsx
    │   ├── Profile.jsx
    │   └── Register.jsx
    ├── services/
    │   ├── api.js
    │   ├── authService.js
    │   ├── bookingService.js
    │   └── movieService.js
    ├── App.css
    ├── App.jsx
    └── index.css
```

## 19. Development Phases

| Phase | Title | Outcome |
|---:|---|---|
| 0 | Planning and Documentation | Approved project design and README |
| 1 | Backend Setup | Express server and basic API response |
| 2 | MongoDB and Models | Database connection and three Mongoose models |
| 3 | Authentication | Registration, login, JWT, and profile endpoint |
| 4 | Movie APIs | Public catalog and admin CRUD |
| 5 | Booking APIs | Booking lifecycle and seat conflict prevention |
| 6 | Admin and Special APIs | Admin middleware, statistics, users, seat availability |
| 7 | Postman Testing | Positive and negative API test plan |
| 8 | React and Vite | Frontend scaffold and route pages |
| 9 | Login/Register UI | Auth context and protected frontend routes |
| 10 | Movie UI | Catalog, search, details, and admin movie screens |
| 11 | Booking UI | Shows, seats, booking creation, and My Bookings |
| 12 | Full Integration and UI Polish | Complete user/admin journeys and responsive design |
| 13 | Testing and Bug Fixing | Full test report and resolved defects |
| 14 | Deployment | Atlas, Render, Vercel, and live verification |

Each phase must be tested before beginning the next phase.

## 20. Testing Strategy

### Backend and API Testing

- Start the backend with the configured environment variables.
- Verify the root health response.
- Test every endpoint in Postman.
- Test valid requests and expected validation failures.
- Test missing and invalid JWTs.
- Test wrong passwords and duplicate registration.
- Test user ownership on booking endpoints.
- Test admin authorization separately from normal users.
- Test invalid MongoDB IDs.
- Test duplicate seat booking and cancelled-seat reuse.
- Confirm route ordering for `/stats`, `/seats/:movieId/:show`, and `/:id`.
- Confirm passwords never appear in responses.

### Frontend Testing

- Test registration, login, logout, and refresh persistence.
- Test public movie browsing and search.
- Test protected route redirects.
- Test admin route restrictions.
- Test show and seat selection states.
- Test booking success, conflict errors, and cancellation.
- Test loading, empty, and API error states.
- Test responsive layouts on desktop and mobile widths.

### Integration and Deployment Testing

- Test the complete user journey from registration to cancellation.
- Test the complete admin journey from login to statistics.
- Confirm CORS and environment variables in the deployed environments.
- Verify the production frontend calls the deployed backend.
- Confirm secrets and `.env` files are excluded from version control.

## 21. Deployment Architecture

```text
User Browser
     |
     v
React + Vite frontend on Vercel
     |
     | HTTPS REST requests with JWT
     v
Node.js + Express backend on Render
     |
     | Mongoose connection using MONGO_URI
     v
MongoDB Atlas
```

### Deployment Configuration

- MongoDB Atlas hosts the production database.
- Render hosts the Node.js and Express backend.
- Vercel hosts the React and Vite frontend.
- Backend environment variables: `PORT`, `MONGO_URI`, `JWT_SECRET`.
- Frontend environment variable: `VITE_API_URL`.
- CORS must allow the deployed frontend origin.
- Secrets must be configured in hosting-provider environment settings and never committed.

## 22. Local Setup

### Prerequisites

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- Git

### Backend

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run dev
```

Set these values in `server/.env`:

```text
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/movie_ticket_booking
JWT_SECRET=replace-with-a-long-random-secret
```

### Frontend

```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```

Set `client/.env` to:

```text
VITE_API_URL=http://localhost:5000/api
```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:5000`.

## 23. Production Environment Variables

Configure these in the hosting providers rather than committing them:

| Provider | Variable | Value |
|---|---|---|
| Render | `PORT` | `10000` or the provider-assigned port |
| Render | `MONGO_URI` | MongoDB Atlas connection string |
| Render | `JWT_SECRET` | Long random production secret |
| Vercel | `VITE_API_URL` | Render backend URL ending in `/api` |

## 24. API Documentation

The complete API inventory is documented in [postman/PHASE-7-POSTMAN-TEST-PLAN.md](postman/PHASE-7-POSTMAN-TEST-PLAN.md). An importable collection is available at [postman/Movie Ticket Booking API.postman_collection.json](postman/Movie%20Ticket%20Booking%20API.postman_collection.json).

## 25. Deployment Runbook

### MongoDB Atlas

1. Create a MongoDB Atlas project and cluster.
2. Create a database user with a strong password.
3. Add the Render outbound IP range, or use the provider's documented network access configuration.
4. Copy the connection string into Render as `MONGO_URI`.

### Render

1. Push this repository to GitHub.
2. Create a Render Web Service from the repository, or use the included `render.yaml` blueprint.
3. Set the root directory to `server` when configuring manually.
4. Use `npm install` as the build command and `npm start` as the start command.
5. Add `MONGO_URI` and `JWT_SECRET` as secret environment variables.
6. Deploy and verify `GET https://<render-service>/`.

### Vercel

1. Import the same GitHub repository into Vercel.
2. Set the project root directory to `client`.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Set `VITE_API_URL` to the deployed Render API URL plus `/api`.
5. Deploy and verify direct navigation to `/movies`, `/login`, and `/admin`.
6. The included `client/vercel.json` keeps React Router routes working on refresh.

### CORS

Before production launch, restrict the backend CORS policy to the Vercel deployment origin instead of allowing every origin. The frontend must use HTTPS URLs in production.

## 26. Testing

Run the frontend checks:

```powershell
cd client
npm run lint
npm run build
```

The Phase 13 report in [PHASE-13-TEST-REPORT.md](PHASE-13-TEST-REPORT.md) records the complete local API and browser verification matrix.

## 27. Screenshots

Add deployment screenshots here after the first public release:

- Home and featured movies
- Movie search and details
- Seat selection and booking summary
- My Bookings
- Admin dashboard

## 28. Future Improvements

- Add a dedicated showtime collection instead of static show labels.
- Add payment processing and ticket email delivery.
- Add booking expiry and transactional seat locking.
- Add poster upload storage rather than URL-only posters.
- Add automated CI tests for backend and frontend changes.
- Add rate limiting, structured logging, and production monitoring.
- Add pagination and filtering for large movie and user collections.

## Project Status

Phase 14 deployment preparation is complete. The application is production-buildable and includes Render/Vercel deployment metadata, but public deployment still requires the owner's GitHub, MongoDB Atlas, Render, and Vercel accounts and their private environment values.
