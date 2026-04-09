# Task Manager Assignment

A small full stack Task Manager built for the assignment requirements using:

- React + Vite for the frontend
- Express for the backend API
- SQLite for persistent storage

## Features

- View all tasks
- Add a new task
- Mark a task as completed
- Delete a task
- Filter tasks by all, completed, or incomplete
- Edit an existing task title
- Loading and error states in the UI
- Basic backend validation with clear JSON responses
- Basic API tests

## Project Structure

- `frontend/` contains the React client
- `backend/` contains the Express API and SQLite database setup

## Run Locally

### 1. Install dependencies

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

### 2. Start the backend

```bash
cd backend
npm run dev
```

The API will run on `http://localhost:3001`.

### Run backend tests

```bash
cd backend
npm test
```

### 3. Start the frontend

```bash
cd frontend
npm run dev
```

The frontend will run on Vite's local dev server and proxy API requests to the backend.

## Frontend API Environment Variable

The frontend reads the backend base URL from `VITE_API_BASE_URL`.

- Local development can keep using relative requests through the Vite proxy.
- Docker sets `VITE_API_BASE_URL=http://localhost:3001` at build time.

## Run with Docker

From the project root:

```bash
docker compose up --build
```

Then open `http://localhost:4173`.

Docker services:

- frontend served by Vite preview on port `4173`
- backend API on port `3001`
- SQLite persisted in a named Docker volume mounted at `/app/data/tasks.db`

## API Endpoints

- `GET /tasks` returns all tasks
- `GET /tasks?completed=true|false` filters by completion status
- `POST /tasks` creates a task with `{ "title": "..." }`
- `PATCH /tasks/:id` updates completion and/or title with `{ "completed": true }` or `{ "title": "..." }`
- `DELETE /tasks/:id` deletes a task

## Notes

- Tasks are persisted in a local SQLite database at `backend/data/tasks.db`.
- I kept the scope intentionally small and focused on the required CRUD flow, validation, and clear structure.
