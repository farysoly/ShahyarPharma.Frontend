#Requires -Version 5.1
<#
.SYNOPSIS
  F9: packages the frontend build for the IIS deploy. Checks dist\ (index.html, web.config, hashed assets, no CDN
  reference) and copies it to <ReleaseRoot>\<Version>\web. The site itself is updated by the backend script
  Deploy-ShahyarPharma.ps1 -WebPackage <that folder> (B13, D-156), which also backs up and rolls back the files.
  Run on the build machine after `npm run build`. Nothing here touches IIS (D-108/D-109: product owner runs the deploy).

.EXAMPLE
  .\deploy\deploy.ps1 -Version 1.0.0 -ReleaseRoot D:\Release
#>
param(
    [Parameter(Mandatory)][string] $Version,
    [Parameter(Mandatory)][string] $ReleaseRoot,
    [string] $Dist = (Join-Path $PSScriptRoot '..\dist')
)
$ErrorActionPreference = 'Stop'

$Dist = (Resolve-Path $Dist).Path
foreach ($required in @('index.html', 'web.config', 'assets')) {
    if (-not (Test-Path (Join-Path $Dist $required))) { throw "dist is incomplete: $required is missing (run npm run build)." }
}
$cdn = Get-ChildItem $Dist -Recurse -Include *.html, *.js, *.css |
    Select-String -Pattern 'https?://(cdn\.|fonts\.googleapis|fonts\.gstatic|unpkg\.com|cdnjs\.)' -List
if ($cdn) { throw "CDN reference found (D-57): $($cdn[0].Path)" }

$target = Join-Path (Join-Path $ReleaseRoot $Version) 'web'
if (Test-Path $target) { throw "$target already exists; use a new version folder." }
New-Item -ItemType Directory -Path $target -Force | Out-Null
Copy-Item -Path (Join-Path $Dist '*') -Destination $target -Recurse
$files = (Get-ChildItem $target -Recurse -File).Count
Write-Host "Frontend package ready: $target ($files files)."
Write-Host "Next (on the server, as administrator): Deploy-ShahyarPharma.ps1 -WebPackage `"$target`" ... (docs/deploy-iis.md in the backend repo)."
