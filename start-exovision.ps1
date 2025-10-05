# ExoVision AI Startup Script
# This script starts both backend and frontend servers

param(
    [switch]$Test,
    [switch]$Backend,
    [switch]$Frontend,
    [switch]$Both
)

$ErrorActionPreference = "Stop"

Write-Host "ExoVision AI - NASA Exoplanet Identifier" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# Get the script directory
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Check if both servers should be started (default)
if (-not $Backend -and -not $Frontend -and -not $Test) {
    $Both = $true
}

if ($Backend -or $Both) {
    Write-Host "`n🐍 Starting Python Backend Server..." -ForegroundColor Green
    
    # Check if backend dependencies are installed
    $BackendDir = Join-Path $ScriptDir "backend"
    if (-not (Test-Path (Join-Path $BackendDir "requirements.txt"))) {
        Write-Host "❌ Backend directory not found or requirements.txt missing" -ForegroundColor Red
        exit 1
    }
    
    # Start backend server in background
    $BackendJob = Start-Job -ScriptBlock {
        param($BackendDir)
        Set-Location $BackendDir
        uvicorn main:app --reload --host 0.0.0.0 --port 8000
    } -ArgumentList $BackendDir
    
    Write-Host "✅ Backend server starting on http://localhost:8000" -ForegroundColor Green
    Write-Host "   Job ID: $($BackendJob.Id)" -ForegroundColor Yellow
    
    # Wait a moment for the server to start
    Start-Sleep -Seconds 3
}

if ($Frontend -or $Both) {
    Write-Host "`n⚛️ Starting React Frontend Server..." -ForegroundColor Blue
    
    # Check if frontend dependencies are installed
    $FrontendDir = Join-Path $ScriptDir "frontend"
    if (-not (Test-Path (Join-Path $FrontendDir "package.json"))) {
        Write-Host "❌ Frontend directory not found or package.json missing" -ForegroundColor Red
        exit 1
    }
    
    # Check if node_modules exists
    if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
        Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
        Set-Location $FrontendDir
        npm install
    }
    
    # Start frontend server in background
    $FrontendJob = Start-Job -ScriptBlock {
        param($FrontendDir)
        Set-Location $FrontendDir
        npm run dev
    } -ArgumentList $FrontendDir
    
    Write-Host "✅ Frontend server starting on http://localhost:3000" -ForegroundColor Blue
    Write-Host "   Job ID: $($FrontendJob.Id)" -ForegroundColor Yellow
    
    # Wait for the server to start
    Start-Sleep -Seconds 5
}

if ($Test) {
    Write-Host "`n🧪 Running API Connection Test..." -ForegroundColor Magenta
    
    # Wait a bit more if servers were just started
    if ($Backend -or $Frontend -or $Both) {
        Write-Host "⏳ Waiting for servers to fully initialize..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    }
    
    # Test backend connection
    Write-Host "Testing backend server..." -ForegroundColor Yellow
    try {
        $BackendResponse = Invoke-WebRequest -Uri "http://localhost:8000/" -Method GET -TimeoutSec 10
        Write-Host "✅ Backend server responding (Status: $($BackendResponse.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "❌ Backend server not responding: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test frontend proxy
    Write-Host "Testing frontend proxy..." -ForegroundColor Yellow
    try {
        $ProxyResponse = Invoke-WebRequest -Uri "http://localhost:3000/api/" -Method GET -TimeoutSec 10
        Write-Host "✅ Frontend proxy working (Status: $($ProxyResponse.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "❌ Frontend proxy not working: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test prediction endpoint
    Write-Host "Testing prediction endpoint..." -ForegroundColor Yellow
    try {
        $PredResponse = Invoke-WebRequest -Uri "http://localhost:3000/api/predict/manual" `
            -Method POST -ContentType "application/json" `
            -Body '{"koi_period": 9.48, "koi_prad": 2.26}' -TimeoutSec 10
        Write-Host "✅ Prediction endpoint working" -ForegroundColor Green
    } catch {
        if ($_.Exception.Message -like "*400*" -or $_.Exception.Message -like "*No trained model*") {
            Write-Host "✅ Prediction endpoint working (expected error: no trained model)" -ForegroundColor Green
        } else {
            Write-Host "❌ Prediction endpoint error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

if ($Both -or $Backend -or $Frontend) {
    Write-Host "`n🎉 ExoVision AI is now running!" -ForegroundColor Green
    Write-Host "=================================" -ForegroundColor Green
    Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "Backend:  http://localhost:8000" -ForegroundColor Cyan
    Write-Host "API Docs: http://localhost:8000/docs" -ForegroundColor Cyan
    
    Write-Host "`n📋 Available commands:" -ForegroundColor Yellow
    Write-Host "- Upload dataset and train models via the web interface" -ForegroundColor White
    Write-Host "- Make predictions with manual input" -ForegroundColor White
    Write-Host "- View model performance metrics" -ForegroundColor White
    Write-Host "- Download comprehensive PDF reports" -ForegroundColor White
    
    Write-Host "`n🛑 To stop the servers:" -ForegroundColor Red
    Write-Host "Press Ctrl+C or close this window" -ForegroundColor White
    
    # Keep the script running and show job status
    Write-Host "`n📊 Server Status Monitor" -ForegroundColor Magenta
    Write-Host "=========================" -ForegroundColor Magenta
    
    try {
        while ($true) {
            Start-Sleep -Seconds 30
            
            if ($BackendJob) {
                $BackendState = Get-Job -Id $BackendJob.Id | Select-Object -ExpandProperty State
                Write-Host "Backend: $BackendState" -ForegroundColor $(if ($BackendState -eq "Running") {"Green"} else {"Red"})
            }
            
            if ($FrontendJob) {
                $FrontendState = Get-Job -Id $FrontendJob.Id | Select-Object -ExpandProperty State
                Write-Host "Frontend: $FrontendState" -ForegroundColor $(if ($FrontendState -eq "Running") {"Blue"} else {"Red"})
            }
        }
    } catch {
        Write-Host "`nStopping servers..." -ForegroundColor Yellow
        
        if ($BackendJob) {
            Stop-Job -Id $BackendJob.Id -PassThru | Remove-Job
        }
        
        if ($FrontendJob) {
            Stop-Job -Id $FrontendJob.Id -PassThru | Remove-Job
        }
        
        Write-Host "✅ Servers stopped." -ForegroundColor Green
    }
}