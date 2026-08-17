# Northline Roofing & Exteriors - 24-Hour Build

A config-driven roofing estimator and owner panel, built with Next.js and MongoDB.

## Features
- **Dynamic Public Estimator**: Multi-step form built dynamically from database configuration.
- **Server-Side Calculation**: Pricing logic and cost estimation executes securely on the backend.
- **Owner Panel**: Protected dashboard to view captured leads and edit rates/multipliers in real-time without redeploying.

## Prerequisites
- Node.js 18+
- A running MongoDB instance (local or Atlas)

## How to Run Locally

1. **Clone the repository and install dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env` file in the root directory (one is provided but verify it matches your MongoDB setup).
   ```env
   DATABASE_URL="mongodb+srv://analavishnu4_db_user:10dNfPgk8YQiGIqI@krishna.6yy2ndb.mongodb.net/want?appName=krishna"
   ADMIN_USER="admin"
   ADMIN_PASS="password123"
   ```

3. **Database Setup**:
   Push the schema to MongoDB and generate the Prisma Client:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   *Note: Next.js dev server may automatically generate the client, but running this ensures it matches the schema.*

4. **Seed the Database**:
   Populate the database with the initial configuration and existing leads:
   ```bash
   node scripts/seed.mjs
   ```

5. **Start the Development Server**:
   ```bash
   npm run dev
   ```

6. **Access the App**:
   - Public Estimator: `http://localhost:3000`
   - Owner Panel: `http://localhost:3000/admin`

## Test Credentials for Owner Panel
- **Username**: `admin`
- **Password**: `password123`
