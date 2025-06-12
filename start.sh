#!/bin/bash

# Check if .env file exists
if [ ! -f .env ]; then
  echo "Creating .env file from example..."
  cp .env.example .env
  echo "Please edit the .env file with your secure password before continuing."
  exit 1
fi

# Start the containers
docker-compose up -d

echo "ScanCore CMS is starting..."
echo "Access the CMS at http://localhost:3456"
echo "Access phpMyAdmin at http://localhost:8765"
