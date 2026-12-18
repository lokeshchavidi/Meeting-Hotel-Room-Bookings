# RoomDesk — Meeting Room Booking

Web app to manage meeting rooms and book them without double-booking.

**Stack:** Spring Boot · React (Vite) · H2 (default) or MySQL

## Features

1. **Rooms** — list / add / edit / delete. Unique room name; capacity 2–50.
2. **Book a room** — form with clash messaging (HTTP 409 on overlap).
3. **Day schedule** — date picker + grid (rooms × 9 AM–7 PM hourly slots).
4. **My bookings** — look up by name, cancel upcoming bookings (past cannot be cancelled).

## Quick start

### Backend

```bash
cd backend
mvn spring-boot:run
```

API: `http://localhost:8080`  
H2 console: `http://localhost:8080/h2-console` (JDBC URL `jdbc:h2:mem:meetingrooms`)

**MySQL instead of H2:**

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

Update credentials in `backend/src/main/resources/application-mysql.properties` if needed.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173` (proxies `/api` to the backend)

## API

| Method | Path | Notes |
|--------|------|--------|
| GET/POST/PUT/DELETE | `/api/rooms` | CRUD; unique name; capacity 2–50 |
| POST | `/api/bookings` | 409 overlap, 400 bad/past date or end ≤ start |
| GET | `/api/bookings?date=YYYY-MM-DD` | Bookings for that day, grouped by room |
| GET | `/api/bookings?bookedBy=Name` | Bookings for a person |
| GET | `/api/bookings/bookers` | Distinct booker names |
| DELETE | `/api/bookings/{id}` | Cancel; past bookings rejected |
