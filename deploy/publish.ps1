<#
  Lab8 - publicarea SubNET (echivalentul "Publish" din Visual Studio).
  Construieste aplicatia si copiaza in folderul de publicare doar ce trebuie in productie:

    <Target>\app\            codul compilat (dist), package.json, ecosystem.config.cjs, .env, node_modules (fara dev)
    <Target>\sites\mvc\      web.config pentru site-ul IIS proiect-mvc-demo.com
    <Target>\sites\api\      web.config pentru site-ul IIS proiect-api-demo.com

  Folosire (PowerShell ca Administrator, daca Target este in C:\inetpub):
    cd C:\PPAW\dns-platform
    powershell -ExecutionPolicy Bypass -File deploy\publish.ps1
    powershell -ExecutionPolicy Bypass -File deploy\publish.ps1 -Target D:\publicare\subnet
#>
param(
  [string]$Target = 'C:\inetpub\subnet'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Invoke-Step([string]$text, [scriptblock]$action) {
  Write-Host "==> $text" -ForegroundColor Cyan
  & $action
  if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw "Pasul '$text' a esuat (cod $LASTEXITCODE)." }
}

Invoke-Step 'Build (server + front-end)' { npm run build }

$app = Join-Path $Target 'app'
$mvcSite = Join-Path $Target 'sites\mvc'
$apiSite = Join-Path $Target 'sites\api'

Invoke-Step "Copiere in $app" {
  New-Item -ItemType Directory -Force $app, $mvcSite, $apiSite | Out-Null
  if (Test-Path (Join-Path $app 'dist')) { Remove-Item -Recurse -Force (Join-Path $app 'dist') }
  Copy-Item -Recurse 'dist' (Join-Path $app 'dist')
  Copy-Item 'package.json', 'package-lock.json', 'ecosystem.config.cjs', '.env.example' $app -Force
}

Invoke-Step 'Copiere web.config pentru site-urile IIS' {
  Copy-Item 'deploy\iis\proiect-mvc-demo.com\web.config' $mvcSite -Force
  Copy-Item 'deploy\iis\proiect-api-demo.com\web.config' $apiSite -Force
}

Invoke-Step 'Instalare dependinte de productie (npm ci --omit=dev)' {
  Push-Location $app
  try { npm ci --omit=dev --no-audit --no-fund } finally { Pop-Location }
}

# .env (parola bazei) nu se suprascrie niciodata; la prima publicare se porneste de la .env.example
$envFile = Join-Path $app '.env'
if (-not (Test-Path $envFile)) {
  Copy-Item (Join-Path $app '.env.example') $envFile
  Write-Host "ATENTIE: completeaza DB_PASSWORD in $envFile" -ForegroundColor Yellow
}

Write-Host ''
Write-Host "Publicat in $Target" -ForegroundColor Green
Write-Host 'Pasii urmatori:'
Write-Host "  1. cd $app ; node dist\Repository_CodeFirst\update-database.js   (migrari + seed)"
Write-Host '  2. pm2 start ecosystem.config.cjs ; pm2 save'
Write-Host "  3. IIS: site-urile proiect-mvc-demo.com -> $mvcSite si proiect-api-demo.com -> $apiSite"
