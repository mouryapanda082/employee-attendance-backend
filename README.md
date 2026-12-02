# Employee Attendance Management System Backend

## Team Members

- Mourya Panda (2402018)
- Javvadi Rishi Vardhan (2403431)
- Manepalli Harisankar (2402025)

## Setup

```bash
npm install
cp .env.example .env
npm start
```

Update `.env` with your `MONGO_URI` and `JWT_SECRET` before running `npm start`.

## API Routes

- `GET /` - Health check
- `POST /api/auth/register` - Register a user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get logged-in user profile
- `POST /api/attendance/check-in` - Check in for today
- `PUT /api/attendance/check-out` - Check out for today
- `GET /api/attendance/my-records` - Get own attendance records (`?month=&year=`)
- `PUT /api/attendance/:id` - Update attendance record (admin)
- `DELETE /api/attendance/:id` - Delete attendance record (admin)
- `GET /api/reports/daily` - Daily attendance report (`?date=YYYY-MM-DD`, admin)
- `GET /api/reports/employee/:userId` - Employee attendance report (`?month=&year=`)
- `GET /api/reports/summary` - Overall attendance summary (`?month=&year=`, admin)
