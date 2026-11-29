Set-Location "C:\Games\abbey-of-stillness"
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { exit 1 }
npm run build
