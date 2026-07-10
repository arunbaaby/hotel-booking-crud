# Hotel Booking CRUD App

## Overview
A full‑stack **Hotel Booking CRUD** application built with **Laravel** for the backend API and **Next.js (React + TypeScript)** for the frontend. The app demonstrates a clean separation of concerns, modern UI/UX patterns, and a robust data‑seeding workflow.

---

## Features
- **Room Management** – Create, read, update, and delete hotel rooms.
- **Booking System** – Customers can book rooms; admins can manage bookings.
- **User Authentication** – JWT‑based authentication with role‑based access (admin / user).
- **Responsive UI** – Designed with vanilla CSS, using a premium dark‑mode aesthetic.
- **Database Seeders** – Populate sample data with `DummyDataSeeder` for rapid prototyping.

---

## Tech Stack
| Layer | Technology |
|-------|------------|
| **Backend** | Laravel 10 (PHP 8.2), MySQL, Eloquent ORM |
| **Frontend** | Next.js (React 18) + TypeScript, Vite, CSS Modules |
| **Styling** | Vanilla CSS with modern design tokens |
| **Testing** | PHPUnit (backend), Jest + React Testing Library (frontend) |
| **Dev Tools** | Composer, npm |

---

## Prerequisites
- **Node.js** >= 18.x
- **npm** (or yarn)
- **PHP** >= 8.2 with Composer
- **MySQL** (or MariaDB) instance

---

## Installation
### 1. Clone the repository
```bash
git clone https://github.com/your-username/hotel-booking-crud.git
cd hotel-booking-crud
```
### 2. Backend Setup (Laravel)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# configure DB in .env then
php artisan migrate --seed
```
### 3. Frontend Setup (Next.js)
```bash
cd ../frontend
npm install
npm run dev
```
The frontend runs at `http://localhost:3000` and the API at `http://localhost:8000`.

---

## Running Tests
```bash
# Backend
php artisan test

# Frontend
npm run test
```

---

## Contributing
1. Fork the repo
2. Create a feature branch
3. Follow PSR‑12 (PHP) and ESLint (TSX) standards
4. Write tests
5. Open a PR

---

## License
MIT – see [LICENSE](LICENSE).

---

## Contact
Open an issue or reach out to **Your Name** at <your.email@example.com>.
