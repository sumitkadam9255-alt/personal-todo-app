<<<<<<< HEAD

# TaskFlow - Personal To-Do App

A full-stack Personal To-Do application built using React.js,
Node.js, Express.js and MongoDB.

## Features

- User registration and login
- Secure password hashing
- JWT authentication
- Personal task management
- Add, edit and delete tasks
- Set task priority: Low, Medium, High
- Set due date and time
- Complete and reopen tasks
- Search tasks
- Filter by status and priority
- Dashboard with task statistics
- Overdue and upcoming task overview
- Update user profile
- Change password
- User-specific task privacy

## Technologies

Frontend:
- React.js
- Vite
- Axios
- Lucide React
- CSS

Backend:
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

## Requirements

Install these before running the project:

1. Node.js (LTS version)
2. MongoDB Community Server or MongoDB Atlas
3. Visual Studio Code

## Installation

### Step 1: Open the project

Open the personal-todo-app folder in VS Code.

### Step 2: Install backend dependencies

Open the VS Code terminal:

    cd server
    npm install

### Step 3: Configure MongoDB

Open server/.env.

For local MongoDB, use:

    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/personal_todo
    JWT_SECRET=change_this_to_a_long_random_secret
    CLIENT_URL=http://localhost:5173

Make sure MongoDB Server is installed and running.

### Step 4: Start backend

From the server folder, run:

    npm run dev

Backend address:

    http://localhost:5000

### Step 5: Install frontend dependencies

Open a second VS Code terminal:

    cd client
    npm install

### Step 6: Start frontend

Run:

    npm run dev

Frontend address:

    http://localhost:5173

Open the frontend address in your browser.

## API Routes

Authentication:
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

Tasks:
- GET /api/tasks
- POST /api/tasks
- GET /api/tasks/:id
- PUT /api/tasks/:id
- PATCH /api/tasks/:id/toggle
- DELETE /api/tasks/:id

User:
- PUT /api/users/profile
- PUT /api/users/password

## Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes require a valid token.
- Task operations are restricted to the authenticated user.
- The backend assigns task ownership using the authenticated user's ID.

## Build frontend

From the client folder:

    npm run build

The production build is created in the client/dist folder.
=======
# personal-todo-app
A full-stack Personal To-Do App built with React.js, Node.js, Express.js, and MongoDB. Features include secure user authentication, task management, priority levels, due dates, search, filters, and a personalized dashboard.
>>>>>>> da3bbdaf036c4f3743bfbda5a5829d908c679c4c
