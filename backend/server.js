'use strict';
require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { syncAuthIndexes } = require('./src/utils/authIndexMaintenance');

const PORT = process.env.PORT || 3000;

/*
 * ─────────────────────────────────────────────────────────────────────────────
 *  HOW TO CREATE THE FIRST STAFF ACCOUNT (run in Mongo shell):
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  const bcrypt = require('bcrypt');
 *  const hash = await bcrypt.hash('YourSecurePassword123!', 12);
 *
  *  db.staffs.insertOne({
  *    name: "Head Librarian",
  *    email: "librarian@rvu.edu.in",
  *    password: hash,
  *    role: "staff",
 *    staffId: "RVU-LIB-001",
 *    department: "Library",
 *    designation: "Librarian",
 *    isActive: true,
 *    createdAt: new Date(),
 *    updatedAt: new Date()
 *  });
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

async function startServer() {
  try {
    await connectDB();
    await syncAuthIndexes();
    app.listen(PORT, () => {
      if (process.env.NODE_ENV !== 'production') {
        console.log(`\n🚀  RVUlibflow backend running on http://localhost:${PORT}`);
        console.log(`📚  Environment : ${process.env.NODE_ENV || 'development'}\n`);
      }
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('❌  Failed to start server:', err.message);
    }
    process.exit(1);
  }
}

startServer();
