#!/bin/bash
set -e

# Create necessary directories if they don't exist
mkdir -p /docker-data/scancore/uploads
mkdir -p /docker-data/scancore/config
mkdir -p /docker-data/scancore/modules

# Check if the CMS is already installed
if [ ! -f "/docker-data/scancore/config/installed.json" ]; then
  echo "ScanCore CMS not installed. Installation will be available at first run."
else
  echo "ScanCore CMS already installed. Starting normally."
fi

# Execute the CMD
exec "$@"
