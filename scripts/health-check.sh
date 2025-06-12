#!/bin/bash

# Health check script for ScanCore v2
set -e

HEALTH_URL=${1:-http://localhost:3456}
MAX_ATTEMPTS=30
ATTEMPT=1

echo "🏥 Starting health check for ${HEALTH_URL}"

while [ $ATTEMPT -le $MAX_ATTEMPTS ]; do
    echo "Attempt ${ATTEMPT}/${MAX_ATTEMPTS}..."
    
    if curl -f -s "${HEALTH_URL}/api/health" > /dev/null; then
        echo "✅ Health check passed!"
        exit 0
    fi
    
    echo "❌ Health check failed, retrying in 10 seconds..."
    sleep 10
    ATTEMPT=$((ATTEMPT + 1))
done

echo "❌ Health check failed after ${MAX_ATTEMPTS} attempts"
exit 1
