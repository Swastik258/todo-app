# MERN Todo App (Vite + React + Tailwind)

## Stack
- MongoDB
- Express
- React (Vite)
- Node.js
- Tailwind CSS

## Project Structure
- `server/` Express + MongoDB API
- `client/` Vite React app with Tailwind UI

## Backend Setup
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

## MongoDB Setup (Docker)
From project root:
```bash
docker compose up --build -d
```

This starts:
- Frontend on `http://localhost:5173`
- Backend API on `http://localhost:5000`
- MongoDB on `mongodb://127.0.0.1:27017/todoapp`
- Mongo Express on `http://localhost:8081`
- Internal Docker network: `todo-net` (services talk via names like `mongodb`, `backend`)

Stop database services:
```bash
docker compose down
```

## Frontend Setup
```bash
cd client
npm install
npm run dev
```

## Environment Variables
In `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/todoapp
```

In `client/.env`:
```env
VITE_API_URL=/api
```

## API Endpoints
- `GET /api/health` (includes database connection status)
- `GET /api/todos`
- `POST /api/todos`
- `PUT /api/todos/:id`
- `DELETE /api/todos/:id`
