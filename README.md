# RoomDesk — Meeting Room Booking

Web app to manage meeting rooms and book them without double-booking.

**Stack:** Spring Boot · React (Vite) · H2 (default) or MySQL

## Features

1. **Auth** — register / login (JWT). Booking requires a signed-in user.
2. **Rooms** — public catalog; admin can add / edit / delete (unique name; capacity 2–50).
3. **Book a room** — paid booking (Card / UPI / Net Banking demo gateway); clash → HTTP 409.
4. **Day schedule** — date picker + grid (rooms × 9 AM–7 PM hourly slots).
5. **My bookings** — signed-in user’s reservations; cancel upcoming (not past).
6. **Admin dashboard** — booking stats, status filters, confirm / complete / cancel.

### Demo accounts

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@steins.hotel  | admin123  |
| Guest | guest@steins.hotel  | guest123  |

## Quick start (npm)

From the project root (first time only):

```bash
npm run install:all
```

Start **both** backend + frontend:

```bash
npm start
```

Or start separately:

```bash
npm run start:backend
npm run start:frontend
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:8080  
- H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:meetingrooms`)

**MySQL instead of H2** (see commented notes in `application.properties` / `application-mysql.properties`):

```bash
npm run start:mysql
```

Edit username/password in `backend/src/main/resources/application-mysql.properties` if needed.

## API

| Method | Path | Notes |
|--------|------|--------|
| GET/POST/PUT/DELETE | `/api/rooms` | CRUD; unique name; capacity 2–50 |
| POST | `/api/bookings` | 409 overlap, 400 bad/past date or end ≤ start |
| GET | `/api/bookings?date=YYYY-MM-DD` | Bookings for that day, grouped by room |
| GET | `/api/bookings?bookedBy=Name` | Bookings for a person |
| GET | `/api/bookings/bookers` | Distinct booker names |
| DELETE | `/api/bookings/{id}` | Cancel; past bookings rejected |
