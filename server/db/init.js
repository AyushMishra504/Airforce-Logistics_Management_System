/**
 * Database Initialization Script
 * Creates the database if it doesn't exist, then runs schema.sql
 */

const { Client } = require("pg");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const DB_NAME = process.env.PG_DATABASE || "military_logistics";

async function initDatabase() {
  // Step 1: Connect to default 'postgres' database to create our DB
  const adminClient = new Client({
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    host: process.env.PG_HOST,
    port: parseInt(process.env.PG_PORT),
    database: "postgres",
  });

  try {
    await adminClient.connect();
    console.log("✅ Connected to PostgreSQL server");

    // Check if database exists
    const dbCheck = await adminClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [DB_NAME]
    );

    if (dbCheck.rows.length === 0) {
      await adminClient.query(`CREATE DATABASE ${DB_NAME}`);
      console.log(`✅ Database "${DB_NAME}" created successfully`);
    } else {
      console.log(`ℹ️  Database "${DB_NAME}" already exists`);
    }
  } catch (err) {
    console.error("❌ Error creating database:", err.message);
    process.exit(1);
  } finally {
    await adminClient.end();
  }

  // Step 2: Connect to our database and run schema
  const appClient = new Client({
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    host: process.env.PG_HOST,
    port: parseInt(process.env.PG_PORT),
    database: DB_NAME,
  });

  try {
    await appClient.connect();
    console.log(`✅ Connected to "${DB_NAME}" database`);

    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");

    await appClient.query(schema);
    console.log("✅ Schema created and seed data inserted successfully");
    console.log("");
    console.log("🚀 Database initialization complete!");
    console.log("   You can now start the server with: npm run dev");
  } catch (err) {
    console.error("❌ Error running schema:", err.message);
    process.exit(1);
  } finally {
    await appClient.end();
  }
}

initDatabase();
