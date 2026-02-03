# Frontend Developer Intern Assignment (Auth + Dashboard)

This repository contains a full-stack demo with a React frontend and a Node.js + Express backend. It implements authentication, protected routes, profile management, and CRUD operations for tasks.

**Tech Stack**
- Frontend: React, React Router, Bootstrap 5, Axios
- Backend: Node.js, Express, MongoDB (Mongoose), JWT, bcrypt

**Project Structure**
- `frontend/` React client
- `backend/` Express API
- `postman_collection.json` (optional, import into Postman)

**Features**
- Signup + login with hashed passwords
- JWT-protected routes
- Profile fetch + update
- Task CRUD (create, list, get single, update, delete)
- Search + filter UI on dashboard
- Validation and clear error messages
- Loading and success states

## Setup

### 1) Backend Environment
Create `backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### 2) Frontend Environment (optional)
Create `frontend/.env`:
```env
REACT_APP_API_BASE_URL=http://localhost:5000/api/v1
```

## Run the Project

### Backend
```powershell
cd backend
npm install
npm run dev
```
Server runs at `http://localhost:5000`.

### Frontend
```powershell
cd frontend
npm install
npm start
```
Client runs at `http://localhost:3000`.

## Demo Credentials
- Create a user using the Register page.
- Or call `POST /api/v1/auth/signup` from Postman to seed a user.

## API Endpoints (v1)
**Auth**
- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`

**Profile**
- `GET /api/v1/users/me`
- `PUT /api/v1/users/me`

**Tasks**
- `POST /api/v1/tasks`
- `GET /api/v1/tasks`
- `GET /api/v1/tasks/:id`
- `PUT /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`

## Postman Collection
If included, import `postman_collection.json` and set:
- `baseUrl` = `http://localhost:5000/api/v1`
- `token` = JWT from login response
- `taskId` = a valid task id

## How Would You Scale This for Production? (5-10 lines)
1. Add centralized logging and monitoring (pino/winston + Grafana/ELK).
2. Use managed secrets and env configs per environment.
3. Add rate limiting, refresh tokens, and stricter password policies.
4. Implement pagination, indexes on `user` and `createdAt` for tasks.
5. Introduce caching (Redis) for common reads.
6. Add CI for tests and linting; run build checks before deploy.
7. Use Docker + health checks and deploy behind a load balancer.
8. Configure CORS per environment and add CDN for static assets.
