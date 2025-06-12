#!/bin/bash

echo "🚀 Testing Complete ScanCore System..."
echo "====================================="

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ docker-compose not found. Please install Docker Compose."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
POSTGRES_PASSWORD=scancore_secure_password_2024
JWT_SECRET=your-super-secure-jwt-secret-key-change-this-in-production
EOF
    echo "✅ .env file created"
fi

# Use docker compose (newer) or docker-compose (older)
COMPOSE_CMD="docker compose"
if ! docker compose version &> /dev/null; then
    COMPOSE_CMD="docker-compose"
fi

echo "🏗️  Building and starting services..."
$COMPOSE_CMD up --build -d

if [ $? -eq 0 ]; then
    echo "✅ Services started successfully!"
    
    echo "⏳ Waiting for services to be ready..."
    sleep 15
    
    echo "🔍 Checking service status..."
    $COMPOSE_CMD ps
    
    echo ""
    echo "🌐 Service URLs:"
    echo "   ScanCore CMS: http://localhost:3456"
    echo "   PostgreSQL:   localhost:5678"
    echo "   phpMyAdmin:   http://localhost:8765"
    echo ""
    
    # Test if services are responding
    echo "🧪 Testing service connectivity..."
    
    # Test Next.js app
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:3456 | grep -q "200\|302"; then
        echo "✅ ScanCore CMS is responding"
    else
        echo "❌ ScanCore CMS is not responding"
    fi
    
    # Test phpMyAdmin
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:8765 | grep -q "200"; then
        echo "✅ phpMyAdmin is responding"
    else
        echo "❌ phpMyAdmin is not responding"
    fi
    
    echo ""
    echo "📋 Next Steps:"
    echo "1. Open http://localhost:3456 in your browser"
    echo "2. You should see the ScanCore installer"
    echo "3. Complete the installation process"
    echo "4. Test the login and dashboard"
    echo ""
    echo "🛑 To stop services: $COMPOSE_CMD down"
    
else
    echo "❌ Failed to start services!"
    echo "📋 Checking logs..."
    $COMPOSE_CMD logs
    exit 1
fi
