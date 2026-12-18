# KD Properties

KD Properties is a bilingual (English/Marathi) property listing website for Shrigonda. The frontend uses React + Vite and the backend uses Node.js, Express and MySQL.

## Requirements

- Node.js and npm
- MySQL Server / MySQL Workbench

## 1. Configure MySQL

Create/select the `kd_properties` database and ensure the original `users`, `properties` and `enquiries` tables exist. Then run `backend/kd_properties_migration.sql` once in MySQL Workbench. This adds the `area`, `bedrooms` and `customer_id` columns used by the updated application.

## 2. Configure backend environment

In the `backend` folder, copy `.env.example` to `.env` and enter your local MySQL password and a long private JWT secret. Never upload `.env` to GitHub or share it publicly.

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=kd_properties
JWT_SECRET=replace_with_a_long_random_secret
```

## 3. Install dependencies

Open a terminal in the project root:

```bash
npm.cmd install
```

Open another terminal in `backend`:

```bash
cd backend
npm.cmd install
```

## 4. Run the application

Terminal 1 (project root):

```bash
npm.cmd run dev
```

Terminal 2 (`backend` folder):

```bash
npm.cmd run dev
```

- Frontend: http://localhost:5173
- Backend: https://acceptable-illumination-production-fb25924e.up.railway.app
- Database check: https://acceptable-illumination-production-fb25924e.up.railway.app/api/db-test

Keep both terminals running while using the website.

## Implemented features

- English / Marathi language selection (language preference is retained in the browser)
- Public property list and property details loaded from MySQL
- Admin login and protected admin pages
- Add, list, edit and delete properties
- Customer registration, login and dashboard
- Customer enquiries saved to MySQL
- Admin enquiry list, status updates and deletion
- Admin customer list and deletion

## Notes

- The property image selector currently provides a local preview only. A server-side image upload feature is not configured yet; existing image URLs are preserved when editing.
- The contact page form is currently a visual/demo form and does not save contact messages.
- If you already have the database tables, do not recreate them. Run the migration SQL once before testing the updated property/enquiry pages.
- Do not include `node_modules`, `.env`, or database credentials when sharing this project.
