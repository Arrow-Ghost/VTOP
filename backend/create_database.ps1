# PowerShell script to create PostgreSQL database
# Run this script: .\create_database.ps1

Write-Host "Creating VTOP database..." -ForegroundColor Green

# Try to find psql
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue

if (-not $psqlPath) {
    Write-Host "ERROR: psql not found in PATH" -ForegroundColor Red
    Write-Host "Please ensure PostgreSQL is installed and psql is in your PATH" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Common PostgreSQL installation paths:" -ForegroundColor Yellow
    Write-Host "  C:\Program Files\PostgreSQL\15\bin\psql.exe" -ForegroundColor Cyan
    Write-Host "  C:\Program Files\PostgreSQL\14\bin\psql.exe" -ForegroundColor Cyan
    Write-Host "  C:\Program Files\PostgreSQL\13\bin\psql.exe" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "You can also use pgAdmin GUI to create the database" -ForegroundColor Yellow
    exit 1
}

# Prompt for PostgreSQL username (default: postgres)
$username = Read-Host "Enter PostgreSQL username (default: postgres)"
if ([string]::IsNullOrWhiteSpace($username)) {
    $username = "postgres"
}

# Prompt for password
$password = Read-Host "Enter PostgreSQL password" -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
$plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Set PGPASSWORD environment variable
$env:PGPASSWORD = $plainPassword

Write-Host "Attempting to create database 'vtop_db'..." -ForegroundColor Yellow

# Create database
$createDbCommand = "CREATE DATABASE vtop_db;"
$result = & psql -U $username -d postgres -c $createDbCommand 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "SUCCESS: Database 'vtop_db' created successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Update backend/.env with your DATABASE_URL" -ForegroundColor Cyan
    Write-Host "2. Run: cd backend && npm run prisma:migrate" -ForegroundColor Cyan
    Write-Host "3. Run: cd backend && npm run prisma:seed" -ForegroundColor Cyan
} else {
    if ($result -match "already exists") {
        Write-Host "Database 'vtop_db' already exists. That's okay!" -ForegroundColor Yellow
    } else {
        Write-Host "ERROR: Failed to create database" -ForegroundColor Red
        Write-Host $result -ForegroundColor Red
        Write-Host ""
        Write-Host "Common issues:" -ForegroundColor Yellow
        Write-Host "- PostgreSQL service not running" -ForegroundColor Cyan
        Write-Host "- Incorrect username/password" -ForegroundColor Cyan
        Write-Host "- PostgreSQL not installed" -ForegroundColor Cyan
    }
}

# Clear password from environment
Remove-Item Env:\PGPASSWORD

