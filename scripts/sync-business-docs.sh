#!/usr/bin/env bash
# همگام‌سازی اسناد کسب‌وکار از ریپوی بک‌اند (منبع حقیقت) به ریپوی فرانت.
#   scripts/sync-business-docs.sh <مسیر-ریپوی-فرانت>   ← فقط در بک‌اند (فایل docs/business/.master لازم است)
#   scripts/sync-business-docs.sh --check              ← بررسی drift در هر دو ریپو (چک‌سام)
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
docs="$root/docs"

list_files() { # مسیرهای نسبت به docs/
  ( cd "$1/docs" && { find business -type f ! -name CHECKSUMS.sha256 ! -name VERSION ! -name .master ! -name .synced-copy
      echo API-CONTRACT.md; echo ARCHITECTURE-GUARDRAILS.md; echo CAPABILITIES.md; } | LC_ALL=C sort )
}
make_sums() { ( cd "$1/docs" && list_files "$1" | while read -r f; do sha256sum "$f"; done ) ; }

check() { # $1 = ریشهٔ ریپو
  local r="$1" sums="$1/docs/business/CHECKSUMS.sha256"
  [ -f "$sums" ] || { echo "CHECKSUMS.sha256 نیست: $r"; return 1; }
  local expected actual
  expected="$(cut -d' ' -f3- "$sums" | LC_ALL=C sort)"
  actual="$(list_files "$r")"
  if [ "$expected" != "$actual" ]; then echo "ناهمخوانی فهرست فایل‌ها در $r"; diff <(echo "$expected") <(echo "$actual") || true; return 1; fi
  ( cd "$r/docs" && sha256sum --quiet -c business/CHECKSUMS.sha256 ) || { echo "DRIFT: محتوای فایل‌ها با چک‌سام نمی‌خواند ($r)"; return 1; }
  echo "OK: اسناد کسب‌وکار سالم است ($r) — $(cat "$r/docs/business/VERSION")"
}

if [ "${1:-}" = "--check" ]; then check "$root"; exit $?; fi
[ -n "${1:-}" ] || { echo "استفاده: $0 <مسیر-فرانت> | --check"; exit 2; }
[ -f "$docs/business/.master" ] || { echo "این ریپو master نیست؛ همگام‌سازی فقط از بک‌اند."; exit 3; }
target="$(cd "$1" && pwd)"
[ -d "$target/docs" ] || { echo "مقصد docs ندارد: $target"; exit 4; }

# ۱) چک‌سام و نسخه در master
make_sums "$root" > "$docs/business/CHECKSUMS.sha256"
echo "$(date +%F) sha256:$(sha256sum "$docs/business/CHECKSUMS.sha256" | cut -c1-12)" > "$docs/business/VERSION"
# ۲) کپی (حذف فایل‌های اضافه در مقصد)
mkdir -p "$target/docs/business" "$target/scripts"
find "$target/docs/business" -type f ! -name .synced-copy -delete
( cd "$docs" && list_files "$root" | while read -r f; do mkdir -p "$target/docs/$(dirname "$f")"; cp "$f" "$target/docs/$f"; done )
cp "$docs/business/CHECKSUMS.sha256" "$docs/business/VERSION" "$target/docs/business/"
cp "$root/scripts/sync-business-docs.sh" "$root/scripts/sync-business-docs.ps1" "$target/scripts/"
echo "کپی فقط‌خواندنی؛ منبع حقیقت: ریپوی ShahyarPharma.Backend. ویرایش نکنید. (مجدداً: sync-business-docs از بک‌اند)" > "$target/docs/business/.synced-copy"
# ۳) بررسی
check "$root"; check "$target"
