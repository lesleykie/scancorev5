#!/bin/bash

echo "🔨 Testing ScanCore Docker Build..."
echo "=================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

echo "✅ Docker is running"

# Build the Docker image
echo "🏗️  Building Docker image..."
docker build -t scancore-test:latest .

if [ $? -eq 0 ]; then
    echo "✅ Docker build successful!"
    
    # Check image size
    echo "📊 Image details:"
    docker images scancore-test:latest
    
    # Test if image can start (quick test)
    echo "🧪 Testing if container can start..."
    docker run --rm -d --name scancore-test-quick -p 3456:3456 \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://test:test@localhost:5432/test \
        -e JWT_SECRET=test-secret \
        scancore-test:latest
    
    sleep 5
    
    if docker ps | grep -q scancore-test-quick; then
        echo "✅ Container started successfully!"
        docker stop scancore-test-quick
    else
        echo "❌ Container failed to start"
        docker logs scancore-test-quick
    fi
else
    echo "❌ Docker build failed!"
    exit 1
fi
