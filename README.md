# Afford Medical Notification System (MERN Stack)

This repository contains the full MERN (MongoDB, Express, React, Node.js) implementation of the Afford Medical Notification System Evaluation.

## Architecture

```
├── notification_system_design.md  # Answers for Stage 1 to Stage 6
├── backend/                       # Node.js + Express + MongoDB Backend
│   ├── src/
│   │   ├── controllers/           # API logic and Priority Queue execution
│   │   ├── models/                # Mongoose schema for local read-state tracking
│   │   ├── routes/                # Express routes
│   │   ├── api.ts                 # External evaluation-service fetch logic
│   │   └── server.ts              # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/                      # React + Vite + TS Frontend
│   ├── src/
│   │   ├── App.tsx                # Main UI
│   │   ├── api.ts                 # API fetch to backend
│   │   └── index.css              # Minimal styling
│   ├── package.json
│   └── vite.config.ts
├── screenshots/                   # Execution screenshots
└── README.md
```

## Setup Instructions

### Prerequisites
- **Node.js** (v18+)
- **MongoDB** running locally on default port (`mongodb://localhost:27017`)

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```
2. Start the backend server:
   ```bash
   npm run dev
   ```
   > The backend will run on `http://localhost:5000`

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite React app:
   ```bash
   npm run dev
   ```
   > The frontend will run on `http://localhost:5173`

## Features Implemented
- **MongoDB Integration**: The application tracks read states dynamically using MongoDB, allowing seamless "Mark as Read" functionality without mutating the evaluation server's raw data.
- **Priority Inbox**: Computes the top 10 highest-priority unread notifications locally via a highly-efficient **Min Heap (O(N log K))**.
  - `Priority = weight + recency` (`Placement=3` > `Result=2` > `Event=1`).
- **React Frontend**: Minimalist, clean UI featuring category filtering, live priority computation, and "Mark as Read" actions.

> **Note**: The evaluation prompt specified fetching from `http://4.224.186.213/evaluation-service/notifications`. However, this endpoint requires an `Authorization: Bearer <token>` header which was not provided in the prompt. 
> 
> You can pass your authorization token using an environment variable in the backend:
> ```bash
> AUTH_TOKEN="your_token_here" npm run dev
> ```
> 
> If no token is provided or if the API rejects the request, the backend gracefully falls back to generating robust mock data so the Top 10 logic and Frontend rendering can still be properly evaluated.
