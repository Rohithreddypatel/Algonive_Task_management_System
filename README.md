# Algonive_Task_management_System — Collaborative Task Management

A full-stack task management web application for small teams and startups.

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6, Axios    |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB (Mongoose ODM)              |
| Auth       | JWT (jsonwebtoken) + bcryptjs       |
| Reminders  | node-cron + Nodemailer              |
| Styling    | Custom CSS (design system)          |

---

## Project Structure

```
Algonive_Task_management_System/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── reminderJob.js     # Cron job for deadline reminders
│   ├── middleware/
│   │   └── auth.js            # JWT auth middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   └── Team.js
│   ├── routes/
│   │   ├── auth.js            # /api/auth
│   │   ├── tasks.js           # /api/tasks
│   │   └── teams.js           # /api/teams
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── Sidebar.jsx
    │   │   │   └── Sidebar.css
    │   │   └── tasks/
    │   │       └── TaskModal.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── TaskContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx / Auth.css
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx / Dashboard.css
    │   │   ├── Tasks.jsx / Tasks.css
    │   │   ├── Team.jsx / Team.css
    │   │   └── Profile.jsx / Profile.css
    │   ├── utils/
    │   │   └── api.js         # Axios instance
    │   ├── App.jsx
    │   ├── index.js
    │   └── index.css          # Global design system
    └── package.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Clone & Setup Backend

```bash
cd /backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and email credentials
npm run dev
```

### 2. Setup Frontend

```bash
cd Algonive_Task_management_System/frontend
npm install
npm start
```

The app will be available at **http://localhost:3000**

The API runs at **http://localhost:5000**

---

## Features

###  User Authentication
- Signup / Login with JWT
- Persistent sessions (token in localStorage)
- Password change from profile
- Role-based access (admin / member)

### Task Management
- Create, edit, delete tasks
- Assign tasks to team members
- **Kanban board** view (Pending → In Progress → Completed)
- **List/table** view
- Filter by status, priority, search

### Task Status & Priority
- Status: `pending` / `in-progress` / `completed`
- Priority: `low` / `medium` / `high` / `urgent`
- One-click status transitions on each card

### Deadline Reminders
- Set due dates on tasks
- Automated **daily cron job at 8:00 AM** sends email reminders for tasks due tomorrow
- Users can toggle notifications on/off from Profile

### Team Collaboration
- Create a team (generates unique invite code)
- Join teams via invite code
- View all team members
- Shared task board across the team

---

## API Endpoints

### Auth `/api/auth`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login |
| GET | `/me` | Get current user |
| PUT | `/profile` | Update profile |
| PUT | `/change-password` | Change password |

### Tasks `/api/tasks`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Get all tasks (with filters) |
| GET | `/stats` | Get task statistics |
| GET | `/:id` | Get single task |
| POST | `/` | Create task |
| PUT | `/:id` | Update task |
| DELETE | `/:id` | Delete task |
| POST | `/:id/comments` | Add comment |

### Teams `/api/teams`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Create team |
| GET | `/my` | Get user's team |
| POST | `/join` | Join via invite code |
| DELETE | `/leave` | Leave team |
| GET | `/members` | List team members |

---

## Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@email.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:3000
```

---

## Deployment

**Frontend**: Deploy the `frontend/` folder to Vercel, Netlify, or any static host after running `npm run build`.

**Backend**: Deploy to Railway, Render, or any Node.js host. Set `MONGODB_URI` to a MongoDB Atlas connection string.

Set `REACT_APP_API_URL` in the frontend to point to your deployed backend URL.
