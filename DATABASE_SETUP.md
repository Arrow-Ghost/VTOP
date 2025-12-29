# Database Setup Guide

## Method 1: Using pgAdmin (GUI - Easiest)

1. **Open pgAdmin** (usually in Start Menu)
2. **Connect to PostgreSQL server** (right-click on "Servers" → "Create" → "Server")
   - Name: `PostgreSQL` (or any name)
   - Host: `localhost`
   - Port: `5432`
   - Username: `postgres`
   - Password: Your PostgreSQL password
3. **Create Database**:
   - Right-click on "Databases" → "Create" → "Database"
   - Name: `vtop_db`
   - Click "Save"

## Method 2: Using PowerShell Script

```powershell
cd backend
.\create_database.ps1
```

This script will:
- Prompt for PostgreSQL username (default: postgres)
- Prompt for password
- Create the database automatically

## Method 3: Using psql Command Line

### Step 1: Open Command Prompt or PowerShell

### Step 2: Navigate to PostgreSQL bin directory (if not in PATH)
```powershell
cd "C:\Program Files\PostgreSQL\15\bin"
# Or version 14, 13, etc.
```

### Step 3: Run psql
```powershell
.\psql.exe -U postgres
```

### Step 4: Create database
```sql
CREATE DATABASE vtop_db;
\q
```

### Alternative: One-line command
```powershell
.\psql.exe -U postgres -c "CREATE DATABASE vtop_db;"
```

## Method 4: Using SQL File

```powershell
cd backend
psql -U postgres -f create_database.sql
```

## Method 5: If PostgreSQL is not installed

### Download and Install PostgreSQL

1. **Download**: https://www.postgresql.org/download/windows/
2. **Install**: Run the installer
   - Remember the password you set for `postgres` user
   - Default port: `5432`
   - Default username: `postgres`
3. **Verify Installation**:
   ```powershell
   psql --version
   ```

## Troubleshooting

### Error: "psql: command not found"
- PostgreSQL is not installed, OR
- PostgreSQL bin directory is not in PATH
- **Solution**: Add PostgreSQL bin to PATH or use full path

### Error: "password authentication failed"
- Wrong password
- **Solution**: Use the password you set during PostgreSQL installation

### Error: "could not connect to server"
- PostgreSQL service is not running
- **Solution**: Start PostgreSQL service:
  ```powershell
  # Check service status
  Get-Service -Name postgresql*
  
  # Start service (replace X with version number)
  Start-Service postgresql-X-X
  ```

### Error: "database already exists"
- Database already created
- **Solution**: This is fine! You can proceed to migrations

### Error: "permission denied"
- User doesn't have permission
- **Solution**: Use `postgres` superuser or grant permissions

## Verify Database Creation

```powershell
psql -U postgres -l
```

Look for `vtop_db` in the list.

## After Database Creation

1. **Update backend/.env**:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/vtop_db?schema=public"
   ```

2. **Run migrations**:
   ```powershell
   cd backend
   npm run prisma:migrate
   ```

3. **Seed database**:
   ```powershell
   npm run prisma:seed
   ```

## Quick Test Connection

```powershell
psql -U postgres -d vtop_db -c "SELECT version();"
```

If this works, your database is ready!

