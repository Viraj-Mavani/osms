#!/bin/bash

# OSMS Development Server Launcher
# This script automates project setup and starts the Next.js development server

set -e

echo "Starting OSMS Development Environment..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js is not installed. Please install it first.${NC}"
    exit 1
fi

echo -e "${BLUE}Node.js version:${NC} $(node --version)"
echo -e "${BLUE}npm version:${NC} $(npm --version)"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}📦 Installing dependencies...${NC}"
    npm install
    echo -e "${GREEN}✓ Dependencies installed${NC}"
else
    echo -e "${GREEN}✓ Dependencies already installed${NC}"
fi

# Run linter
echo -e "${BLUE}🔍 Running linter...${NC}"
npm run lint

# Start development server
echo -e "${BLUE}▶️  Starting development server...${NC}"
echo -e "${YELLOW}Server will be available at http://localhost:3000${NC}"
npm run dev
