# مخزن آفلاین npm (D-164)

پوشهٔ `cache/` یک کش کامل npm برای همین `package-lock.json` است (همهٔ ۱۹ پکیج تأییدشده و وابستگی‌هایشان، به‌علاوهٔ باینری‌های **Windows x64**: rolldown، tailwind oxide، lightningcss، esbuild، oxc، unrs). در git نیست؛ مثل `packages-offline` نوگت کنار کار می‌ماند.
ساخته‌شده روی box در 2026-12-02 و آزموده با `npm ci --offline --os=win32 --cpu=x64` (۳۹۶ پکیج، بدون اینترنت).

## نصب روی ویندوز (بدون اینترنت) — در `C:\Projects\ShahyarPharma\ShahyarPharma.Frontend`
```powershell
node --version            # باید >= 22.12 باشد
npm ci --offline --cache .\npm-offline\cache
npm run check             # guard، docs:check، tsc، eslint، prettier، vite build
npm run dev               # http://localhost:5173 (proxy `/api` ← بک‌اند http://localhost:7791، پروفایل http)
```
اگر `npm ci` گفت پکیجی در کش نیست (`ENOTCACHED`)، `package-lock.json` با کش نمی‌خواند: کش را دوباره روی ماشین دارای اینترنت بسازید.

## به‌روزرسانی کش (ماشین دارای اینترنت، پس از هر تغییر `package-lock.json`)
```bash
npm ci --cache ./npm-offline/cache --ignore-scripts
# باینری‌های ویندوز (نام/نسخه از package-lock.json، بسته‌هایی که os شامل win32 و cpu شامل x64 است):
npm cache add @rolldown/binding-win32-x64-msvc@<نسخه> --cache ./npm-offline/cache   # و بقیه
npm ci --offline --os=win32 --cpu=x64 --cache ./npm-offline/cache --ignore-scripts   # آزمون در پوشهٔ موقت
```
