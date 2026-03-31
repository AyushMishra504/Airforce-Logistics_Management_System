# How to Run

This project consists of a full-stack PERN application (PostgreSQL, Express, React, Node.js) for a Military Logistics Database System. 

To run the application, you will need to start both the frontend client and backend server simultaneously. Open two separate terminal windows.

### 1. Start the Backend Server (Express/Node.js)

In your first terminal, navigate to the `server` directory and run the development server:

```bash
cd server
npm install    # (Only needed the very first time)
npm run dev
```

### 2. Start the Frontend Client (React/Vite)

In your second terminal, navigate to the `client` directory and start the development server:

```bash
cd client
npm install    # (Only needed the very first time)
npm run dev
```

*(The frontend application will typically be accessible on `http://localhost:5173/` by default, while the backend API runs on port 5000).*

## About the Project

This system is designed to manage Indian Air Force logistics, covering areas such as aircraft tracking, personnel, squadrons, maintenance schedules, and runway operations. It serves as an implementation demonstration of relational database design, including complex schemas, views, and integrity constraints.
