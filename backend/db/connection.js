const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "shopwave_db",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
});

pool.connect((err) => {
  if (err) console.error("❌ PostgreSQL connection error:", err.message);
  else console.log("✅ Connected to PostgreSQL");
});

module.exports = pool;
