# Syntecxhub Task Manager

Full-stack task manager built with the MERN stack for the Syntecxhub Web Development internship (Week 3, Project 1).

## Features

- User registration and login with JWT authentication
- Passwords hashed with bcrypt
- Create, read, update and delete tasks
- Task status, priority and due date
- Filter by status, search by title and sort
- Protected API endpoints using auth middleware
- Every task is scoped to its owner
- Responsive React interface

## Tech stack

- Frontend: React 18, Vite, React Router, Axios
- Backend: Node.js, Express
- Database: MongoDB with Mongoose

## Setup

Prerequisites: Node.js 18+ and a running MongoDB instance (local or Atlas).

### 1. Backend

```
cd backend
npm install
```

The `.env` file is already provided. Edit `MONGO_URI` and `JWT_SECRET` if needed, then:

```
npm run dev
```

The API runs on http://localhost:5000

### 2. Frontend

```
cd frontend
npm install
npm run dev
```

The app runs on http://localhost:5173

## API reference

Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Log in and receive a JWT |
| GET | /api/auth/me | Get the current user (protected) |

Tasks (all protected, send `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/tasks | List tasks. Query: status, search, sort |
| POST | /api/tasks | Create a task |
| GET | /api/tasks/:id | Get one task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

## GitHub submission

Create a repository named `Syntecxhub_Task_Manager`, push this folder, share the status on LinkedIn mentioning @Syntecxhub and submit the repository link through the Submission Form.
