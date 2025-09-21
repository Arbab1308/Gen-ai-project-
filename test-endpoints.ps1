# PowerShell script to test Village Marketplace API endpoints
Write-Host "🧪 Testing Village Marketplace AI Server Endpoints" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3001"

# Function to test an endpoint
function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [string]$Body = $null
    )
    
    Write-Host "Testing: $Name..." -ForegroundColor Yellow
    
    try {
        if ($Method -eq "POST" -and $Body) {
            $response = Invoke-RestMethod -Uri $Url -Method $Method -Body $Body -ContentType "application/json" -TimeoutSec 10
        } else {
            $response = Invoke-RestMethod -Uri $Url -Method $Method -TimeoutSec 10
        }
        
        Write-Host "✅ $Name - SUCCESS" -ForegroundColor Green
        
        # Show some response data
        if ($response.message) {
            Write-Host "   Message: $($response.message)" -ForegroundColor Gray
        }
        if ($response.status) {
            Write-Host "   Status: $($response.status)" -ForegroundColor Gray
        }
        
        return $true
    }
    catch {
        Write-Host "❌ $Name - FAILED" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Test endpoints
$tests = @(
    @{ Name = "Health Check"; Url = "$baseUrl/health" },
    @{ Name = "Welcome"; Url = "$baseUrl/" },
    @{ Name = "Demo Data"; Url = "$baseUrl/demo/data" },
    @{ Name = "AI Story Health"; Url = "$baseUrl/api/ai-story/health" }
)

$passedTests = 0
$totalTests = $tests.Count

foreach ($test in $tests) {
    if (Test-Endpoint -Name $test.Name -Url $test.Url) {
        $passedTests++
    }
    Write-Host ""
}

# Test AI generation
Write-Host "Testing: AI Product Story Generation..." -ForegroundColor Yellow

$productData = @{
    productData = @{
        id = "test-001"
        title = "Handwoven Bamboo Basket"
        category = "Home Decor"
        artisan = "Maria Santos"
        materials = @("bamboo", "natural dye")
        techniques = @("weaving", "dyeing")
    }
    options = @{
        includeDescription = $true
        includeSocialMedia = $false
        includeSEO = $false
        tone = "engaging"
        length = "short"
    }
} | ConvertTo-Json -Depth 3

try {
    $aiResponse = Invoke-RestMethod -Uri "$baseUrl/api/ai-story/product" -Method POST -Body $productData -ContentType "application/json" -TimeoutSec 30
    Write-Host "✅ AI Product Story - SUCCESS" -ForegroundColor Green
    
    if ($aiResponse.data.content.description) {
        Write-Host "   📝 Generated: $($aiResponse.data.content.description.Substring(0, [Math]::Min(100, $aiResponse.data.content.description.Length)))..." -ForegroundColor Gray
    }
    $passedTests++
}
catch {
    Write-Host "❌ AI Product Story - FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

$totalTests++
Write-Host ""

# Results
Write-Host "📊 Test Results: $passedTests/$totalTests tests passed" -ForegroundColor Cyan

if ($passedTests -eq $totalTests) {
    Write-Host ""
    Write-Host "🎉 ALL TESTS PASSED! Your server is working perfectly!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🚀 Ready for hackathon demo!" -ForegroundColor Green
    Write-Host "   ✅ Server is responsive" -ForegroundColor Green
    Write-Host "   ✅ AI endpoints are working" -ForegroundColor Green
    Write-Host "   ✅ Content generation is functional" -ForegroundColor Green
} elseif ($passedTests -gt 0) {
    Write-Host ""
    Write-Host "⚠️  Partial success: $([Math]::Round($passedTests/$totalTests*100))% of tests passed" -ForegroundColor Yellow
    Write-Host "   Core functionality is working - you can proceed with demo" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "❌ Server connection failed" -ForegroundColor Red
    Write-Host "   Make sure the server is running: cd api && node demo-server.js" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🌐 Server should be running on: http://localhost:3001" -ForegroundColor Cyan