#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Startup script for ExoVision AI - NASA Space Apps Challenge 2025
.DESCRIPTION
    This script starts both the FastAPI backend and React frontend servers
    for development and testing of the ExoVision AI system.
#>

Write-Host "🚀 Starting ExoVision AI - NASA Space Apps Challenge 2025" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Blue

# Check if Python is available
Write-Host "🐍 Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>$null
    Write-Host "✅ Found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found! Please install Python 3.9+" -ForegroundColor Red
    exit 1
}

# Check if Node.js is available
Write-Host "🟢 Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>$null
    Write-Host "✅ Found Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found! Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

# Check if dataset exists
Write-Host "📊 Checking for NASA dataset..." -ForegroundColor Yellow
if (Test-Path "cumulative_2025.10.03_21.13.31.csv") {
    Write-Host "✅ NASA dataset found" -ForegroundColor Green
} else {
    Write-Host "⚠️  NASA dataset not found in current directory" -ForegroundColor Orange
    Write-Host "   Please ensure 'cumulative_2025.10.03_21.13.31.csv' is in the project root" -ForegroundColor Orange
}

Write-Host "`n🎯 Choose an option:" -ForegroundColor Cyan
Write-Host "1. Start Backend Server (FastAPI)" -ForegroundColor White
Write-Host "2. Start Frontend Server (React)" -ForegroundColor White  
Write-Host "3. Start Both Servers" -ForegroundColor White
Write-Host "4. Run Integration Tests" -ForegroundColor White
Write-Host "5. Install Dependencies" -ForegroundColor White
Write-Host "6. Exit" -ForegroundColor Gray

$choice = Read-Host "`nEnter your choice (1-6)"

switch ($choice) {
    "1" {
        Write-Host "`n🔧 Starting Backend Server..." -ForegroundColor Yellow
        Write-Host "📡 Backend will be available at: http://localhost:8001" -ForegroundColor Green
        Write-Host "📚 API Documentation: http://localhost:8001/docs" -ForegroundColor Green
        Write-Host "Press Ctrl+C to stop the server`n" -ForegroundColor Gray
        
        Set-Location "backend"
        python main.py
    }
    
    "2" {
        Write-Host "`n🎨 Starting Frontend Server..." -ForegroundColor Yellow
        Write-Host "🌐 Frontend will be available at: http://localhost:3000" -ForegroundColor Green
        Write-Host "Press Ctrl+C to stop the server`n" -ForegroundColor Gray
        
        Set-Location "frontend"
        npm run dev
    }
    
    "3" {
        Write-Host "`n🚀 Starting Both Servers..." -ForegroundColor Yellow
        Write-Host "⚠️  This will open two terminal windows" -ForegroundColor Orange
        Write-Host "📡 Backend: http://localhost:8001" -ForegroundColor Green
        Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Green
        
        # Start backend in new window
        Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd backend; Write-Host '🔧 Backend Server Starting...' -ForegroundColor Yellow; python main.py"
        
        # Wait a moment then start frontend
        Start-Sleep 2
        Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd frontend; Write-Host '🎨 Frontend Server Starting...' -ForegroundColor Yellow; npm run dev"
        
        Write-Host "✅ Both servers are starting in separate windows" -ForegroundColor Green
    }
    
    "4" {
        Write-Host "`n🧪 Running Integration Tests..." -ForegroundColor Yellow
        python test_integration.py
    }
    
    "5" {
        Write-Host "`n📦 Installing Dependencies..." -ForegroundColor Yellow
        
        Write-Host "Installing Python packages..." -ForegroundColor Blue
        Set-Location "backend"
        pip install -r requirements.txt
        
        Write-Host "Installing Node.js packages..." -ForegroundColor Blue
        Set-Location "../frontend"
        npm install
        
        Write-Host "✅ All dependencies installed!" -ForegroundColor Green
        Set-Location ".."
    }
    
    "6" {
        Write-Host "`n👋 Goodbye! Thanks for using ExoVision AI" -ForegroundColor Cyan
        exit 0
    }
    
    default {
        Write-Host "`n❌ Invalid choice. Please run the script again." -ForegroundColor Red
        exit 1
    }
}

Write-Host "`n🌟 ExoVision AI - Exploring the cosmos, one exoplanet at a time! 🪐" -ForegroundColor Cyan