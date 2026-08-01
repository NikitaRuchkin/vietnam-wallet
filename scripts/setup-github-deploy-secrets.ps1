# Sets GitHub Actions deploy secrets for vietnam-wallet.
# Prereq: gh auth login
# Usage: powershell -File scripts/setup-github-deploy-secrets.ps1

$ErrorActionPreference = "Stop"
$gh = "$env:ProgramFiles\GitHub CLI\gh.exe"
if (-not (Test-Path $gh)) { $gh = "gh" }

& $gh auth status | Out-Host

$keyPath = Join-Path $env:TEMP "vw-deploy-key\github_actions_deploy"
if (-not (Test-Path $keyPath)) {
  Write-Error "Deploy private key not found at $keyPath. Re-generate and install pubkey on the server first."
}

& $gh secret set DEPLOY_HOST --body "95.81.120.180" --repo NikitaRuchkin/vietnam-wallet
& $gh secret set DEPLOY_USER --body "root" --repo NikitaRuchkin/vietnam-wallet
Get-Content -Raw $keyPath | & $gh secret set DEPLOY_SSH_KEY --repo NikitaRuchkin/vietnam-wallet

Write-Host "Secrets set. Trigger: gh workflow run Deploy --repo NikitaRuchkin/vietnam-wallet"
