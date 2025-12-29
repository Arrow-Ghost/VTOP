-- SQL script to create VTOP database
-- Run this using: psql -U postgres -f create_database.sql

-- Create database if it doesn't exist
SELECT 'CREATE DATABASE vtop_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'vtop_db')\gexec

-- Connect to the new database
\c vtop_db

-- Grant privileges (optional, adjust as needed)
-- GRANT ALL PRIVILEGES ON DATABASE vtop_db TO your_username;

