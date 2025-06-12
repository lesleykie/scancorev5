# ScanCore v2 CMS

A modular CMS built with Next.js, PostgreSQL, and Docker.

## Getting Started

1. Clone this repository
2. Copy `.env.example` to `.env` and set your secure password
3. Run `chmod +x start.sh stop.sh`
4. Run `./start.sh` to start the CMS
5. Access the CMS at http://localhost:3456
6. Access phpMyAdmin at http://localhost:8765

## Directory Structure

All CMS data is stored in the `/docker-data/scancore` directory:

- `/docker-data/scancore/config` - Configuration files
- `/docker-data/scancore/modules` - CMS modules
- `/docker-data/scancore/uploads` - Uploaded files

## Adding Modules

Modules can be added to the `/docker-data/scancore/modules` directory.

## Stopping the CMS

Run `./stop.sh` to stop the CMS.
