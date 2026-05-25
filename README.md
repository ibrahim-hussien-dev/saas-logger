# SaaS Logger Platform

A robust, full-stack SaaS logging and monitoring system where developers can seamlessly manage applications and ingest application logs securely via a Node.js SDK.

## 🚀 Tech Stack

### Frontend (Client)
- **Framework:** React + Vite
- **Styling:** Tailwind CSS v4
- **State Management:** Zustand
- **Routing:** React Router v6
- **Forms & Validation:** React Hook Form + Zod
- **Charts:** Recharts
- **Data Tables:** TanStack Table v8
- **Icons:** Lucide React
- **Notifications:** React Hot Toast

### Backend (API)
- **Environment:** Node.js + Express.js
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** JWT (JSON Web Tokens) & bcryptjs
- **Security:** Helmet, CORS, Express Rate Limit
- **Architecture:** Clean MVC Architecture

### SDK (logger-sdk)
- **Environment:** Node.js
- **HTTP Client:** Axios
- **Usage:** Lightweight drop-in SDK to send logs from external applications.

## 📂 Project Structure

This project is structured as a monorepo:

```
saas-logger/
├── api/            # Express Backend Server
├── client/         # React + Vite Frontend Dashboard
├── logger-sdk/     # Node.js Logging SDK for external applications
└── vercel.json     # Vercel deployment configuration
```

## 🛠️ Local Development

### 1. Database Setup
Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and get your connection string.

### 2. Backend Setup
```bash
cd api
npm install
```
Create an `api/.env` file:
```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/saas-logger
JWT_SECRET=super_secret_jwt_key
PORT=5000
NODE_ENV=development
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
```
Create a `client/.env` file:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Start the Vite development server:
```bash
npm run dev
```

## 📦 Using the SDK

Developers can use the `logger-sdk` to send logs to the platform from their own projects.

```bash
npm install /path/to/logger-sdk
```

```javascript
const logger = require("logger-sdk");

// Initialize with your Developer API Key and Application Name
logger.init({
  apiKey: "your-secret-api-key",
  appName: "my-payment-service",
  baseURL: "http://localhost:5000/api/v1" // Optional: point to production URL
});

// Send logs
logger.info("Payment processed successfully");
logger.warn("Rate limit approaching");
logger.error("Database connection failed");
```

## 🚀 Deployment (Vercel)

The repository is configured to be easily deployed to Vercel. 
The `vercel.json` file in the root handles routing between the static frontend build and the serverless Express backend.

1. Push your code to GitHub.
2. Import the repository into Vercel.
3. Configure the following Environment Variables in the Vercel dashboard:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `VITE_API_URL` (Set this to your Vercel project URL + `/api/v1`)
4. Vercel will automatically build the `client` and serve `api` as serverless functions.

## 📜 License

MIT License
