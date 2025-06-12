# ScanCore v2 Docker Usage

## Quick Start

### Pull and Run Latest Version
\`\`\`bash
# Pull the latest image
docker pull ghcr.io/lesleykie/scancore-v2/scancore:latest

# Run ScanCore CMS
docker run -d \
  --name scancore \
  -p 3456:3456 \
  -p 5678:5432 \
  -p 8765:8080 \
  -v scancore_data:/docker-data/scancore \
  ghcr.io/lesleykie/scancore-v2/scancore:latest

# Access the installer
open http://localhost:3456
\`\`\`

### Pull Specific Version
\`\`\`bash
# Pull a specific version
docker pull ghcr.io/lesleykie/scancore-v2/scancore:v1.0.0

# Run specific version
docker run -d \
  --name scancore-v1 \
  -p 3456:3456 \
  ghcr.io/lesleykie/scancore-v2/scancore:v1.0.0
\`\`\`

## Available Tags

- `latest` - Latest build from main branch
- `v1.0.0`, `v1.1.0`, etc. - Specific version releases
- `1.0`, `1.1`, etc. - Major.minor versions
- `main` - Latest main branch build

## Ports

- **3456** - ScanCore CMS Web Interface
- **5678** - PostgreSQL Database
- **8765** - phpMyAdmin Interface

## Volumes

- `/docker-data/scancore` - All CMS data and configuration

## Multi-Architecture Support

Images are built for:
- `linux/amd64` (Intel/AMD 64-bit)
- `linux/arm64` (ARM 64-bit, Apple Silicon)

## Complete Docker Compose Setup

\`\`\`yaml
version: '3.8'
services:
  scancore:
    image: ghcr.io/lesleykie/scancore-v2/scancore:latest
    ports:
      - "3456:3456"
      - "5678:5432"
      - "8765:8080"
    volumes:
      - scancore_data:/docker-data/scancore
    environment:
      - NODE_ENV=production
      - JWT_SECRET=your-secret-key-here

volumes:
  scancore_data:
\`\`\`

## Development

To build locally:
\`\`\`bash
git clone https://github.com/lesleykie/scancore-v2.git
cd scancore-v2
docker build -t scancore-local .
docker run -p 3456:3456 scancore-local
