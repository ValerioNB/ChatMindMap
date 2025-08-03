#!/bin/bash

# ConversationMapper Deployment Script
set -e

echo "🚀 Starting ConversationMapper deployment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Check environment variables
if [ -z "$DATABASE_URL" ]; then
    echo "⚠️  Warning: DATABASE_URL not set. Make sure to configure it before running."
fi

if [ -z "$OPENAI_API_KEY" ]; then
    echo "⚠️  Warning: OPENAI_API_KEY not set. Make sure to configure it before running."
fi

# Build the application
echo "🔨 Building application..."
npm run build

# Run database migrations
echo "🗄️  Setting up database..."
if [ ! -z "$DATABASE_URL" ]; then
    npm run db:push
else
    echo "⚠️  Skipping database setup - DATABASE_URL not configured"
fi

# Run type checking
echo "🔍 Running type checks..."
npm run check

echo "✅ Build completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Set your environment variables:"
echo "   export DATABASE_URL='your-database-url'"
echo "   export OPENAI_API_KEY='your-openai-key'"
echo "2. Start the application:"
echo "   npm start"
echo ""
echo "🌐 The app will be available at http://localhost:5000"