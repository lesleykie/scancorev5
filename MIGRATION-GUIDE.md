# ScanCore CMS - Migration Guide

## 🔄 Architectural Changes

This guide covers the migration from the old structure to the new `/docker-data/scancore/` architecture.

## 📋 What Changed

### 1. File Structure
- **Old:** Files in `/app/`, `/components/`, `/lib/`, etc.
- **New:** All files moved to `/docker-data/scancore/`

### 2. Docker Configuration
- **Old:** Host directory mounted into container (`./:/app`)
- **New:** Files built into Docker image (no host mounting)

### 3. Versioning System
- **New:** Simple version tracking in database
- **Features:** Version history, activation, release notes

## 🚀 Migration Steps

### Step 1: Backup Current Setup
\`\`\`bash
# Create backup of current configuration
cp -r . ../scancore-backup-$(date +%Y%m%d)
\`\`\`

### Step 2: Run Cleanup Script
\`\`\`bash
# Make cleanup script executable
chmod +x cleanup-obsolete-files.sh

# Run cleanup (will prompt for confirmation)
./cleanup-obsolete-files.sh
\`\`\`

### Step 3: Build New Docker Image
\`\`\`bash
# Build with new architecture
docker-compose build --no-cache

# Start containers
docker-compose up -d
\`\`\`

### Step 4: Access New Interface
1. Open `docker-data/scancore/startup.html` in browser
2. Click "Start ScanCore CMS"
3. Access installer at `http://localhost:3456`

## 📁 New Directory Structure

\`\`\`
/docker-data/scancore/
├── app/                    # Next.js pages and API routes
├── components/             # React components
├── lib/                    # Core libraries and utilities
├── prisma/                 # Database schema
├── config/                 # Configuration files
├── uploads/                # File uploads
├── modules/                # CMS modules
├── package.json            # Dependencies
└── docker-entrypoint.sh    # Container startup script
\`\`\`

## 🔧 Key Features Added

### Simple Versioning System
- Track version history in database
- Activate/deactivate versions
- Release notes and dates
- Version display in debug page

### Automated Startup
- Web-based startup interface
- No CLI commands required
- Status checking and monitoring

### Enhanced Modularity
- All components in `/docker-data/scancore/`
- Self-contained Docker image
- No external file dependencies

## ⚠️ Important Notes

1. **Data Persistence:** Database data is preserved during migration
2. **Uploads:** Existing uploads in `/docker-data/scancore/uploads/` are preserved
3. **Configuration:** Settings are maintained in database
4. **Modules:** Custom modules should be placed in `/docker-data/scancore/modules/`

## 🐛 Troubleshooting

### Container Won't Start
\`\`\`bash
# Check logs
docker-compose logs nextjs

# Rebuild image
docker-compose build --no-cache
\`\`\`

### Database Connection Issues
\`\`\`bash
# Check PostgreSQL container
docker-compose logs postgres

# Verify environment variables
cat .env
\`\`\`

### File Permission Issues
\`\`\`bash
# Fix permissions
sudo chown -R $USER:$USER docker-data/
chmod -R 755 docker-data/
\`\`\`

## 📞 Support

If you encounter issues during migration:
1. Check the logs: `docker-compose logs`
2. Verify file structure matches the guide
3. Ensure all obsolete files were cleaned up
4. Review the debug page at `/dashboard/debug`

## ✅ Migration Checklist

- [ ] Backup created
- [ ] Cleanup script executed
- [ ] New Docker image built
- [ ] Containers started successfully
- [ ] Installer accessible
- [ ] Database connection working
- [ ] File uploads functional
- [ ] Debug page showing correct info
- [ ] Versioning system operational
