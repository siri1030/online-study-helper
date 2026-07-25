# Online Study Helper

A full-stack web app where students paste study notes and get an **AI-generated summary** and **key points**. Includes user login and the ability to save summaries.

## Tech Stack

- **Frontend:** React (Vite), React Router
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **AI:** OpenAI API (GPT)

## Features

- **Text input** – Paste or type long study material
- **AI summary** – Generate a concise summary and bullet-point key points
- **Save summaries** – Store summaries with an optional title
- **User login** – Register and log in to access the app and saved items
- **Saved page** – View, expand, and delete saved summaries
- **Responsive UI** – Works on desktop and mobile

## Project Structure

```
online-study-helper/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # Layout, shared UI
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # Login, Register, Dashboard, SavedSummaries
│   │   ├── services/       # API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── middleware/     # JWT auth
│   │   ├── models/         # User, Summary
│   │   ├── routes/         # auth, summaries
│   │   ├── services/       # OpenAI
│   │   └── index.js
│   └── package.json
├── .env.example
└── README.md
```

## Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** – local (`mongodb://localhost:27017`) or [MongoDB Atlas](https://www.mongodb.com/atlas)
- **OpenAI API key** – from [OpenAI API keys](https://platform.openai.com/api-keys)

## Run Locally

### 1. Clone or open the project

```bash
cd online-study-helper
```

### 2. Environment variables

Copy the example env into the **server** folder and set your values:

```bash
copy .env.example server\.env
```

Edit `server/.env` and set:

- `MONGODB_URI` – e.g. `mongodb://localhost:27017/online-study-helper` or your Atlas URI
- `JWT_SECRET` – any long random string (e.g. `openssl rand -hex 32`)
- `OPENAI_API_KEY` – your OpenAI API key

### 3. Install dependencies

**Backend:**

```bash
cd server
npm install
```

**Frontend:**

```bash
cd ../client
npm install
```

### 4. Start MongoDB (if local)

If using a local MongoDB:

```bash
# Windows (if installed as service it may already be running)
net start MongoDB

# Or start mongod manually from your MongoDB install path
```

### 5. Start the app

**Terminal 1 – backend:**

```bash
cd server
npm run dev
```

Server runs at **http://localhost:5000**.

**Terminal 2 – frontend:**

```bash
cd client
npm run dev
```

Frontend runs at **http://localhost:5173**.

### 6. Use the app

1. Open **http://localhost:5173** in your browser.
2. **Register** with email and password (or **Log in** if you already have an account).
3. On the **Summarize** page, paste study notes and click **Generate summary**.
4. Optionally add a title and click **Save summary**.
5. Open **Saved** to view and delete saved summaries.

## API Overview

- `POST /api/auth/register` – Register (email, password, optional name)
- `POST /api/auth/login` – Login (email, password)
- `GET /api/auth/me` – Current user (Bearer token)
- `POST /api/summaries/generate` – Generate summary (body: `{ "text": "..." }`)
- `POST /api/summaries` – Save summary (title, originalText, summary, keyPoints)
- `GET /api/summaries` – List user’s summaries
- `GET /api/summaries/:id` – Get one summary
- `DELETE /api/summaries/:id` – Delete a summary

All summary routes require `Authorization: Bearer <token>`.

## Production notes

- Set `CLIENT_URL` to your frontend URL and use HTTPS.
- Use a strong `JWT_SECRET` and keep `.env` out of version control.
- Ensure MongoDB and OpenAI are configured for production (e.g. Atlas, billing).
