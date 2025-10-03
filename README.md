
# Employee Management – Backend (Express + SQLite)

A simple REST API for managing employees.  
Supports Create, Read, Update, Delete (CRUD) and search.

## Tech
- Node.js + Express
- SQLite (file-based database)
- Better-SQLite3 (fast SQLite driver)
- CORS (middleware)

## Setup

```bash
# install deps
npm i

# dev
npm run dev

# tests
npm run test

# build & start
npm run build
npm start

Environment
Create .env in /backend:
PORT=3000
# Prisma
DATABASE_URL="file:./dev.db"
# OR Drizzle/raw SQLite
SQLITE_PATH=./dev.db

API Endpoints
Base URL (dev): http://localhost:3000/api 

Database 
SQLite database is stored in employees.db (or path set in .env).