# ScanCore CMS Deployment Guide

## Quick Start (Production)

### 1. Pull and Run Latest Version
\`\`\`bash
# Clone repository (for docker-compose files)
git clone https://github.com/lesleykie/scancore-v2.git
cd scancore-v2

# Copy environment file
cp .env.example .env

# Edit .env with your settings
nano .env

# Deploy latest version
./deploy.sh
\`\`\`

### 2. Access Your CMS
- **ScanCore CMS**: http://localhost:3456
- **phpMyAdmin**: http://localhost:8765

## Version Management

### Deploy Specific Version
\`\`\`bash
# Deploy version 1.0.0
./deploy-version.sh v1.0.0

# Deploy latest
./deploy-version.sh latest
\`\`\`

### Available Images
- `ghcr.io/lesleykie/scancore-v2/scancore:latest` - Latest stable
- `ghcr.io/lesleykie/scancore-v2/scancore:v1.0.0` - Specific version
- `ghcr.io/lesleykie/scancore-v2/scancore:main` - Development build

## Development

### Local Development Build
\`\`\`bash
# Use development compose file (builds locally)
docker-compose -f docker-compose.dev.yml up -d
\`\`\`

## Configuration Files

- `docker-compose.yml` - Production (uses registry image)
- `docker-compose.dev.yml` - Development (builds locally)  
- `docker-compose.version.yml` - Version-specific deployment
- `.env` - Environment configuration

## Security Notes

- ✅ No hardcoded usernames or passwords
- ✅ All sensitive data in environment variables
- ✅ Public registry image (no authentication needed)
- ✅ Secure defaults with custom JWT secrets
