#!/bin/bash

set -e

echo "🔧 Setting up v0 environment variables..."

# Check if v0 CLI is authenticated
if ! v0 whoami &> /dev/null; then
    echo "❌ Please authenticate with v0 first: v0 auth login"
    exit 1
fi

# Set environment variables
echo "📝 Setting environment variables..."

v0 env add DATABASE_URL "$DATABASE_URL" --env production
v0 env add NEXTAUTH_SECRET "$NEXTAUTH_SECRET" --env production
v0 env add JWT_SECRET "$JWT_SECRET" --env production

# Preview environment
v0 env add DATABASE_URL "$PREVIEW_DATABASE_URL" --env preview
v0 env add NEXTAUTH_SECRET "$NEXTAUTH_SECRET" --env preview
v0 env add JWT_SECRET "$JWT_SECRET" --env preview

echo "✅ Environment variables configured!"
