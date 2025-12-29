# Quick Database Setup - Step by Step

## 🔍 First: Check if PostgreSQL is Installed

### Option A: Check via Services
```powershell
Get-Service -Name postgresql*
```

If you see services listed, PostgreSQL is installed!

### Option B: Check Installation Directory
PostgreSQL is usually installed at:
- `C:\Program Files\PostgreSQL\15\`
- `C:\Program Files\PostgreSQL\14\`
- `C:\Program Files\PostgreSQL\13\`

## 📥 If PostgreSQL is NOT Installed

### Download and Install:
1. Go to: https://www.postgresql.org/download/windows/
2. Download the installer
3. Run installer:
   - **Important**: Remember the password you set for `postgres` user!
   - Default port: `5432` (keep this)
   - Default username: `postgres`
4. Complete installation

## ✅ If PostgreSQL IS Installed

### Method 1: Use pgAdmin (Easiest - GUI)

1. **Open pgAdmin** from Start Menu
2. **Enter master password** (if prompted)
3. **Expand "Servers"** → Right-click → **"Create"** → **"Server"**
4. **General Tab**:
   - Name: `PostgreSQL` (any name)
5. **Connection Tab**:
   - Host: `localhost`
   - Port: `5432`
   - Username: `postgres`
   - Password: Your PostgreSQL password
6. Click **"Save"**
7. **Create Database**:
   - Right-click on "Databases" → **"Create"** → **"Database"**
   - Database: `vtop_db`
   - Click **"Save"**

✅ Done! Database created.

### Method 2: Use PowerShell Script

```powershell
cd backend
.\create_database.ps1
```

This will prompt you for username and password.

### Method 3: Manual psql Command

**Step 1**: Find psql.exe
```powershell
# Try common locations
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" --version
# Or
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" --version
```

**Step 2**: Create database
```powershell
# Replace 15 with your version number
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "CREATE DATABASE vtop_db;"
```

You'll be prompted for password.

### Method 4: Using SQL File

```powershell
cd backend
# Replace 15 with your version
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -f create_database.sql
```

## 🔧 Common Errors & Solutions

### Error: "psql: command not found"
**Solution**: Use full path to psql.exe or add to PATH

### Error: "password authentication failed"
**Solution**: 
- Use the password you set during PostgreSQL installation
- If you forgot, you may need to reset it or reinstall

### Error: "could not connect to server"
**Solution**: 
```powershell
# Start PostgreSQL service
Start-Service postgresql-x64-15
# Replace 15 with your version
```

### Error: "database already exists"
**Solution**: This is fine! Database is already created. Proceed to next step.

## ✅ Verify Database Was Created

```powershell
# Using pgAdmin: Check if vtop_db appears in database list

# OR using psql:
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -l
```

Look for `vtop_db` in the list.

## 🚀 After Database Creation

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

## 💡 Still Having Issues?

**Tell me the exact error message** and I'll help you fix it!

Common things to check:
- ✅ PostgreSQL service is running
- ✅ You know the postgres user password
- ✅ Port 5432 is not blocked by firewall
- ✅ Database name is exactly `vtop_db`

