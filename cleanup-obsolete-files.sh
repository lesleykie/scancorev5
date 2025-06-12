#!/bin/bash

echo "🧹 ScanCore CMS - Obsolete File Cleanup Script"
echo "=============================================="
echo ""

# Define obsolete directories and files
OBSOLETE_DIRS=(
    "app"
    "components"
    "lib"
    "hooks"
    "prisma"
)

OBSOLETE_FILES=(
    "package.json"
    "package-lock.json"
    "next.config.mjs"
    "tailwind.config.ts"
    "tsconfig.json"
    "middleware.ts"
    ".env.example"
    "start.sh"
    "stop.sh"
    "README.md"
)

echo "📋 The following obsolete files/directories were found:"
echo ""

# Check for obsolete directories
for dir in "${OBSOLETE_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        echo "📁 Directory: $dir/"
        find "$dir" -type f | head -5 | sed 's/^/   ├── /'
        file_count=$(find "$dir" -type f | wc -l)
        if [ "$file_count" -gt 5 ]; then
            echo "   └── ... and $((file_count - 5)) more files"
        fi
        echo ""
    fi
done

# Check for obsolete files
for file in "${OBSOLETE_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "📄 File: $file"
    fi
done

echo ""
echo "⚠️  IMPORTANT: These files are now obsolete because:"
echo "   • Application code moved to /docker-data/scancore/"
echo "   • Docker now builds files into image instead of mounting"
echo "   • New modular architecture implemented"
echo ""

read -p "❓ Do you want to delete these obsolete files? (y/N): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "🗑️  Deleting obsolete files..."
    
    # Delete obsolete directories
    for dir in "${OBSOLETE_DIRS[@]}"; do
        if [ -d "$dir" ]; then
            echo "   Removing directory: $dir/"
            rm -rf "$dir"
        fi
    done
    
    # Delete obsolete files
    for file in "${OBSOLETE_FILES[@]}"; do
        if [ -f "$file" ]; then
            echo "   Removing file: $file"
            rm "$file"
        fi
    done
    
    echo ""
    echo "✅ Cleanup completed!"
    echo "📁 Your project now uses the new structure in /docker-data/scancore/"
else
    echo ""
    echo "❌ Cleanup cancelled. Obsolete files remain."
    echo "💡 You can run this script again later to clean up."
fi

echo ""
echo "📖 Next steps:"
echo "   1. Build the new Docker image: docker-compose build"
echo "   2. Start the containers: docker-compose up -d"
echo "   3. Access the installer at: http://localhost:3456"
