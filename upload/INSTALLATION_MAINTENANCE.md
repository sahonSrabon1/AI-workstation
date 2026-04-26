# ZombieCoder LLM Orchestrator - Installation & Maintenance Guide

## Installation Guide

This guide covers installation for both **Linux** and **Windows** operating systems.

---

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Linux Installation](#linux-installation)
3. [Windows Installation](#windows-installation)
4. [Configuration](#configuration)
5. [Running the Application](#running-the-application)
6. [Maintenance Procedures](#maintenance-procedures)
7. [Backup & Recovery](#backup--recovery)
8. [Security Considerations](#security-considerations)

---

## System Requirements

### Minimum Requirements

| Component | Linux | Windows |
|-----------|-------|---------|
| OS | Ubuntu 20.04+ / Debian 11+ | Windows 10/11 |
| RAM | 4 GB | 8 GB |
| Storage | 2 GB | 5 GB |
| CPU | 2 cores | 2 cores |
| Node.js | 18.x+ | 18.x+ |

### Recommended Requirements

| Component | Linux | Windows |
|-----------|-------|---------|
| RAM | 8 GB | 16 GB |
| Storage | 10 GB | 20 GB |
| CPU | 4 cores | 4 cores |

---

## Linux Installation

### Step 1: Install System Dependencies

```bash
# Update package manager
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y curl git build-essential

# Install Node.js 20.x (if not installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install Bun (recommended runtime)
curl -fsSL https://bun.sh/install | bash
source ~/.bashrc
```

### Step 2: Clone and Setup Project

```bash
# Navigate to your workspace
cd /opt  # or your preferred directory

# Clone the repository (or copy project files)
# git clone <repository-url> zombiecoder-llm
# cd zombiecoder-llm

# Or if you have the project files
cd /path/to/my-project

# Install dependencies
bun install

# Install Vector DB service dependencies
cd mini-services/vector-db-service
bun install
cd ../..
```

### Step 3: Configure Environment

```bash
# Create environment file
cat > .env << 'EOF'
DATABASE_URL="file:./db/custom.db"
VECTOR_DB_URL="http://localhost:3031"
NODE_ENV="production"
EOF

# Initialize database
bun run db:push
bun run db:generate
```

### Step 4: Setup as System Service (Optional)

Create a systemd service for production:

```bash
# Create main application service
sudo cat > /etc/systemd/system/zombiecoder-api.service << 'EOF'
[Unit]
Description=ZombieCoder LLM Orchestrator API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/zombiecoder-llm
ExecStart=/usr/bin/bun run dev
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

# Create Vector DB service
sudo cat > /etc/systemd/system/zombiecoder-vector.service << 'EOF'
[Unit]
Description=ZombieCoder Vector DB Service
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/zombiecoder-llm/mini-services/vector-db-service
ExecStart=/usr/bin/bun run dev
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Enable services
sudo systemctl daemon-reload
sudo systemctl enable zombiecoder-api zombiecoder-vector
sudo systemctl start zombiecoder-api zombiecoder-vector
```

### Step 5: Configure Firewall

```bash
# Allow ports
sudo ufw allow 3000/tcp  # Main API
sudo ufw allow 3031/tcp  # Vector DB Service
sudo ufw enable
```

---

## Windows Installation

### Step 1: Install Prerequisites

1. **Install Node.js:**
   - Download from https://nodejs.org/
   - Choose LTS version (20.x recommended)
   - Run installer with default options

2. **Install Bun:**
   ```powershell
   # Open PowerShell as Administrator
   powershell -c "irm bun.sh/install.ps1 | iex"
   ```

3. **Install Git:**
   - Download from https://git-scm.com/download/win
   - Run installer with default options

4. **Install Visual Studio Build Tools** (for native modules):
   - Download from https://visualstudio.microsoft.com/visual-cpp-build-tools/
   - Select "Desktop development with C++"

### Step 2: Setup Project

```powershell
# Open PowerShell
cd C:\projects  # or your preferred directory

# Navigate to project
cd C:\path\to\my-project

# Install dependencies
bun install

# Install Vector DB service dependencies
cd mini-services\vector-db-service
bun install
cd ..\..
```

### Step 3: Configure Environment

```powershell
# Create .env file
@"
DATABASE_URL="file:./db/custom.db"
VECTOR_DB_URL="http://localhost:3031"
NODE_ENV="production"
"@ | Out-File -FilePath .env -Encoding utf8

# Initialize database
bun run db:push
bun run db:generate
```

### Step 4: Setup as Windows Service (Optional)

Using NSSM (Non-Sucking Service Manager):

```powershell
# Download NSSM from https://nssm.cc/download
# Extract and add to PATH

# Install main service
nssm install ZombieCoderAPI "C:\Program Files\bun\bun.exe" "run" "dev"
nssm set ZombieCoderAPI AppDirectory "C:\path\to\my-project"
nssm set ZombieCoderAPI DisplayName "ZombieCoder LLM Orchestrator"
nssm set ZombieCoderAPI Start SERVICE_AUTO_START

# Install Vector DB service
nssm install ZombieCoderVector "C:\Program Files\bun\bun.exe" "run" "dev"
nssm set ZombieCoderVector AppDirectory "C:\path\to\my-project\mini-services\vector-db-service"
nssm set ZombieCoderVector DisplayName "ZombieCoder Vector DB"
nssm set ZombieCoderVector Start SERVICE_AUTO_START

# Start services
nssm start ZombieCoderAPI
nssm start ZombieCoderVector
```

### Step 5: Configure Windows Firewall

```powershell
# Allow ports through firewall
New-NetFirewallRule -DisplayName "ZombieCoder API" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "ZombieCoder Vector" -Direction Inbound -LocalPort 3031 -Protocol TCP -Action Allow
```

---

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database path | `file:./db/custom.db` |
| `VECTOR_DB_URL` | Vector DB service URL | `http://localhost:3031` |
| `NODE_ENV` | Environment mode | `development` |

### Identity Configuration

Edit `config/identity.json` to customize:

```json
{
  "name": "YourSystemName",
  "version": "1.0.0",
  "tagline": "Your tagline here",
  "branding": {
    "owner": "Your Name",
    "organization": "Your Organization",
    "contact": {
      "phone": "+00 000-000-0000",
      "email": "your@email.com",
      "website": "https://yoursite.com"
    }
  },
  "identity_protocol": {
    "system_prompt": "Your custom system prompt...",
    "hallucination_prevention": {
      "similarity_threshold": 0.8,
      "confidence_threshold": 0.75
    }
  }
}
```

### Hallucination Prevention Settings

Adjust thresholds in `identity.json`:

| Parameter | Range | Description |
|-----------|-------|-------------|
| `similarity_threshold` | 0.0 - 1.0 | Minimum RAG similarity score |
| `confidence_threshold` | 0.0 - 1.0 | Minimum confidence for responses |

---

## Running the Application

### Development Mode

**Linux:**
```bash
# Terminal 1: Vector DB Service
cd mini-services/vector-db-service
bun run dev

# Terminal 2: Main Application (auto-starts)
# Dev server runs automatically on port 3000
```

**Windows:**
```powershell
# PowerShell 1: Vector DB Service
cd mini-services\vector-db-service
bun run dev

# PowerShell 2: Main Application (auto-starts)
# Dev server runs automatically on port 3000
```

### Production Mode

**Linux (with systemd):**
```bash
sudo systemctl start zombiecoder-api zombiecoder-vector
sudo systemctl status zombiecoder-api zombiecoder-vector
```

**Windows (with NSSM):**
```powershell
nssm start ZombieCoderAPI
nssm start ZombieCoderVector
```

**Manual (both platforms):**
```bash
# Build and run
bun run build
bun run start

# Or using Next.js standalone
NODE_ENV=production bun .next/standalone/server.js
```

---

## Maintenance Procedures

### Daily Maintenance

**Check Service Status:**
```bash
# Linux
sudo systemctl status zombiecoder-api zombiecoder-vector

# Windows
nssm status ZombieCoderAPI
nssm status ZombieCoderVector
```

**Check Logs:**
```bash
# Linux
sudo journalctl -u zombiecoder-api -f
sudo journalctl -u zombiecoder-vector -f

# Windows (check application logs)
Get-EventLog -LogName Application -Source ZombieCoder* -Newest 100
```

### Weekly Maintenance

**Database Cleanup:**
```bash
# Remove old audit logs (older than 30 days)
sqlite3 db/custom.db "DELETE FROM AuditLog WHERE createdAt < datetime('now', '-30 days');"

# Remove old hallucination logs
sqlite3 db/custom.db "DELETE FROM HallucinationLog WHERE createdAt < datetime('now', '-30 days');"

# Vacuum database
sqlite3 db/custom.db "VACUUM;"
```

**Check Disk Usage:**
```bash
# Linux
df -h
du -sh db/
du -sh mini-services/vector-db-service/

# Windows
Get-PSDrive -PSProvider FileSystem
```

### Monthly Maintenance

**Update Dependencies:**
```bash
# Check for updates
bun outdated

# Update dependencies
bun update

# Update database schema
bun run db:push
```

**Full System Check:**
```bash
# Run linting
bun run lint

# Test API endpoints
curl http://localhost:3000/api/system?action=status
curl http://localhost:3031/health?XTransformPort=3031
```

---

## Backup & Recovery

### Backup Procedures

**Database Backup:**
```bash
# Linux (create backup script)
cat > /opt/zombiecoder-llm/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups/zombiecoder"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup database
sqlite3 db/custom.db ".backup $BACKUP_DIR/db_$DATE.bak"

# Backup identity file
cp config/identity.json $BACKUP_DIR/identity_$DATE.json

# Keep only last 30 days
find $BACKUP_DIR -name "*.bak" -mtime +30 -delete
find $BACKUP_DIR -name "*.json" -mtime +30 -delete
EOF

chmod +x /opt/zombiecoder-llm/backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /opt/zombiecoder-llm/backup.sh
```

**Windows (PowerShell backup script):**
```powershell
# Create backup script
$script = @'
$BACKUP_DIR = "C:\backups\zombiecoder"
$DATE = Get-Date -Format "yyyyMMdd_HHmmss"

New-Item -ItemType Directory -Force -Path $BACKUP_DIR

# Backup database
Copy-Item "db\custom.db" "$BACKUP_DIR\db_$DATE.bak"

# Backup identity file
Copy-Item "config\identity.json" "$BACKUP_DIR\identity_$DATE.json"

# Clean old backups (older than 30 days)
Get-ChildItem $BACKUP_DIR -Recurse | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) } | Remove-Item
'@

Set-Content -Path "C:\path\to\my-project\backup.ps1" -Value $script

# Schedule with Task Scheduler
$action = New-ScheduledTaskAction -Execute "PowerShell.exe" -Argument "-File C:\path\to\my-project\backup.ps1"
$trigger = New-ScheduledTaskTrigger -Daily -At 2am
Register-ScheduledTask -TaskName "ZombieCoderBackup" -Action $action -Trigger $trigger
```

### Recovery Procedures

**Database Recovery:**
```bash
# Stop services
sudo systemctl stop zombiecoder-api zombiecoder-vector

# Restore database
cp /opt/backups/zombiecoder/db_YYYYMMDD_HHMMSS.bak db/custom.db

# Restart services
sudo systemctl start zombiecoder-vector zombiecoder-api
```

**Full System Recovery:**
```bash
# 1. Reinstall dependencies
bun install
cd mini-services/vector-db-service && bun install && cd ../..

# 2. Restore database
cp /opt/backups/zombiecoder/db_latest.bak db/custom.db

# 3. Restore identity
cp /opt/backups/zombiecoder/identity_latest.json config/identity.json

# 4. Restart services
sudo systemctl restart zombiecoder-api zombiecoder-vector
```

---

## Security Considerations

### Network Security

1. **Use HTTPS in Production:**
   ```nginx
   # Nginx reverse proxy example
   server {
       listen 443 ssl;
       server_name your-domain.com;
       
       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

2. **Restrict Vector DB Access:**
   - Vector DB service should only be accessible from localhost
   - Use firewall rules to block external access to port 3031

### Application Security

1. **Rate Limiting:**
   - Implement rate limiting on API endpoints
   - Use middleware to prevent abuse

2. **Input Validation:**
   - All inputs are validated using Zod schemas
   - Never trust user input

3. **Audit Logging:**
   - All actions are logged in the AuditLog table
   - Review logs regularly for suspicious activity

### File Security

1. **Identity File:**
   - `config/identity.json` is monitored by fs.watch
   - Any unauthorized changes trigger warnings
   - Consider making the file read-only in production:
     ```bash
     chmod 444 config/identity.json
     ```

2. **Database:**
   - SQLite database file should have restricted permissions:
     ```bash
     chmod 600 db/custom.db
     chown www-data:www-data db/custom.db
     ```

---

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Port 3000 in use | Kill existing process: `kill -9 $(lsof -t -i:3000)` |
| Database locked | Ensure only one instance is running |
| Vector DB offline | Restart vector service: `systemctl restart zombiecoder-vector` |
| Memory issues | Increase Node.js memory: `NODE_OPTIONS="--max-old-space-size=4096"` |

### Health Check Commands

```bash
# Check all components
curl http://localhost:3000/api/system?action=status

# Check Vector DB
curl http://localhost:3031/health?XTransformPort=3031

# Check database
sqlite3 db/custom.db "SELECT COUNT(*) FROM ConversationMessage;"
```

---

*Installation Guide Version: 1.0.0*  
*Last Updated: 2024*  
*Maintained by: Sahon Srabon, Developer Zone*
