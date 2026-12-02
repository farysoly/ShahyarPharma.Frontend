<#
 همگام‌سازی اسناد کسب‌وکار از ریپوی بک‌اند (منبع حقیقت) به ریپوی فرانت.
   pwsh scripts/sync-business-docs.ps1 -Target ..\ShahyarPharma.Frontend   (فقط در بک‌اند؛ نیاز به docs/business/.master)
   pwsh scripts/sync-business-docs.ps1 -Check                              (بررسی drift در هر دو ریپو)
 فرمت CHECKSUMS.sha256 با نسخهٔ bash یکی است: "<sha256>  <مسیر-نسبی-با-اسلش>".
#>
param([string]$Target, [switch]$Check)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
function Get-DocFiles([string]$r) {
  $d = Join-Path $r 'docs'
  $files = Get-ChildItem (Join-Path $d 'business') -Recurse -File |
    Where-Object { $_.Name -notin @('CHECKSUMS.sha256','VERSION','.master','.synced-copy') } |
    ForEach-Object { $_.FullName.Substring($d.Length + 1).Replace('\','/') }
  $files += 'API-CONTRACT.md'; $files += 'ARCHITECTURE-GUARDRAILS.md'; $files += 'CAPABILITIES.md'
  $files | Sort-Object { $_ } -CaseSensitive
}
function Get-Sums([string]$r) {
  Get-DocFiles $r | ForEach-Object {
    $h = (Get-FileHash -Algorithm SHA256 (Join-Path $r "docs/$_")).Hash.ToLower()
    "$h  $_"
  }
}
function Test-Docs([string]$r) {
  $sumsFile = Join-Path $r 'docs/business/CHECKSUMS.sha256'
  if (-not (Test-Path $sumsFile)) { throw "CHECKSUMS.sha256 نیست: $r" }
  $expected = Get-Content $sumsFile -Encoding UTF8 | Where-Object { $_ }
  $actual = Get-Sums $r
  $diff = Compare-Object $expected $actual
  if ($diff) { $diff | Out-String | Write-Host; throw "DRIFT: اسناد کسب‌وکار با چک‌سام نمی‌خواند ($r)" }
  Write-Host "OK: اسناد کسب‌وکار سالم است ($r) — $(Get-Content (Join-Path $r 'docs/business/VERSION'))"
}
if ($Check) { Test-Docs $root; exit 0 }
if (-not $Target) { throw 'استفاده: -Target <مسیر فرانت> | -Check' }
if (-not (Test-Path (Join-Path $root 'docs/business/.master'))) { throw 'این ریپو master نیست؛ همگام‌سازی فقط از بک‌اند.' }
$t = (Resolve-Path $Target).Path
$sums = Get-Sums $root
[IO.File]::WriteAllText((Join-Path $root 'docs/business/CHECKSUMS.sha256'), (($sums -join "`n") + "`n"), (New-Object Text.UTF8Encoding $false))
$sumHash = (Get-FileHash -Algorithm SHA256 (Join-Path $root 'docs/business/CHECKSUMS.sha256')).Hash.ToLower().Substring(0,12)
"$(Get-Date -Format yyyy-MM-dd) sha256:$sumHash" | Set-Content (Join-Path $root 'docs/business/VERSION') -Encoding UTF8
$tb = Join-Path $t 'docs/business'
New-Item -ItemType Directory -Force $tb, (Join-Path $t 'scripts') | Out-Null
Get-ChildItem $tb -Recurse -File | Where-Object Name -ne '.synced-copy' | Remove-Item -Force
foreach ($f in Get-DocFiles $root) {
  $dest = Join-Path $t "docs/$f"; New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
  Copy-Item (Join-Path $root "docs/$f") $dest -Force
}
Copy-Item (Join-Path $root 'docs/business/CHECKSUMS.sha256'), (Join-Path $root 'docs/business/VERSION') $tb -Force
Copy-Item (Join-Path $root 'scripts/sync-business-docs.sh'), (Join-Path $root 'scripts/sync-business-docs.ps1') (Join-Path $t 'scripts') -Force
'کپی فقط‌خواندنی؛ منبع حقیقت: ریپوی ShahyarPharma.Backend. ویرایش نکنید.' | Set-Content (Join-Path $tb '.synced-copy') -Encoding UTF8
Test-Docs $root; Test-Docs $t
