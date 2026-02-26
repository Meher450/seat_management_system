# Seat Booking System

A standalone React frontend for managing shared-office seat bookings across two rotating batches. All data is managed with in-memory mock data (no backend required).

---

## Tech Stack

| Technology | Version |
| ---------- | ------- |
| React | 18 |
| TypeScript | 5+ |
| Vite | 5.4 |
| Tailwind CSS | 3.4 |
| date-fns | 3 |
| React Router | 6 |

---

## How to Run

### Prerequisites

- **Node.js ≥ 18**
- **npm** (comes with Node)

### Steps

```bash
# 1. Navigate to the frontend folder
cd frontend

# 2. Install dependencies (first time only)
npm install

# 3. Start the development server
npm run dev
```

The app will be available at **http://localhost:5173**

### If the server dies or port is stuck

```bash
# Kill any leftover node processes, then restart
# Windows (PowerShell):
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force

# Then start again:
cd frontend
npm run dev
```

### Production Build

```bash
cd frontend
npm run build     # outputs to frontend/dist/
npm run preview   # preview the built app locally
```

---

## Login Credentials

| ID | Name | Role | Batch |
| -- | ---- | ---- | ----- |
| `E001` | Arjun Mehta | **Admin** | — (no batch, cannot book) |
| `E002`–`E041` | various | Employee | B1 (Squads 1–5, 8 per squad) |
| `E042`–`E081` | various | Employee | B2 (Squads 6–10, 8 per squad) |

**Total: 81 users** — 1 admin + 40 B1 + 40 B2

---

## 2-Week Rotating Cycle

The schedule repeats every **14 days** from a fixed reference Monday (2026-01-05).

| Cycle Week | Mon | Tue | Wed | Thu | Fri | Sat/Sun |
| ---------- | --- | --- | --- | --- | --- | ------- |
| **Week 1** | B1 | B1 | B1 | B2 | B2 | Off |
| **Week 2** | B2 | B2 | B2 | B1 | B1 | Off |

- The **active batch** works on their assigned days and books from the ASSIGNED / BUFFER pool.
- The **non-active (floater) batch** may book **FLOATER** seats on those same days.
- Weekends are fully blocked.
- The **admin (E001)** can view everything but cannot book seats.

---

## Seat Pool Logic (per day)

| Pool | Seats | Who can book | Notes |
| ---- | ----- | ------------ | ----- |
| ASSIGNED | 1–40 | Active batch | First priority |
| BUFFER | 41–50 | Active batch | Unlocks only after all 40 ASSIGNED seats are filled |
| TEMP_BUFFER | varies | Active batch | Released ASSIGNED/BUFFER seats re-enter the pool |
| FLOATER | 1–50 | Non-active batch | Any unbooked seat, labelled FLOATER |

---

## Booking Rules

| # | Rule |
| - | ---- |
| 1 | Booking window opens at **3:00 PM** |
| 2 | You can only book for **tomorrow's date** |
| 3 | **Weekend** dates (Sat/Sun) are fully blocked |
| 4 | Max **1 active booking** per employee per day |
| 5 | Active-batch employees book ASSIGNED or BUFFER seats on their working days |
| 6 | Non-active-batch employees book FLOATER seats on the other batch's working days |
| 7 | An employee may **release** their booking any time |
| 8 | Released seats become TEMP_BUFFER and re-enter the same-day pool |
| 9 | After releasing, an employee may re-book a new seat if available |
| 10 | Released floater seats return to the FLOATER pool |
| 11 | **Admin (E001)** can view all pages but **cannot** book seats |

---

## Project Structure

```
Seat_Booking/
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    └── src/
        ├── App.tsx                  # Router setup
        ├── main.tsx                 # Entry point
        ├── index.css                # Tailwind + custom styles
        ├── context/
        │   ├── AuthContext.tsx       # Login / logout state
        │   └── BookingContext.tsx    # Booking state + validation
        ├── pages/
        │   ├── Login.tsx            # Employee ID login
        │   ├── Dashboard.tsx        # Schedule grid + sidebar
        │   ├── SeatMap.tsx          # Seat selection grid
        │   └── Admin.tsx            # Admin bookings table + stats
        ├── components/
        │   ├── Navbar.tsx           # Top navigation bar
        │   ├── DayCard.tsx          # Day card in schedule grid
        │   ├── SeatCell.tsx         # Single seat button
        │   └── ConfirmationBar.tsx  # Sticky confirm bar
        ├── mock/
        │   ├── users.ts            # 81 employees (1 admin + 80 batch)
        │   ├── seats.ts            # 50 seats (40 ASSIGNED + 10 BUFFER)
        │   └── bookings.ts         # Pre-seeded bookings for today
        └── utils/
            ├── validateBooking.ts   # 8-step booking validation
            ├── schedule.ts          # 2-week rotation + time checks
            └── seats.ts             # Seat status resolution
```
