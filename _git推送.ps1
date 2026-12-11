# 一键提交并推送到 GitHub（token 走本机 ~/.git-credentials，不进仓库）
param([string]$Msg = "auto push")
$git = 'D:\Git\cmd\git.exe'
Set-Location $PSScriptRoot
& $git add -A
$st = & $git status --porcelain
if (-not $st) { "没有改动，跳过"; exit 0 }
& $git commit -m $Msg | Select-Object -Last 2
& $git -c http.sslBackend=openssl -c credential.helper=store push origin main 2>&1 | Select-Object -Last 6
"退出码: $LASTEXITCODE"
exit $LASTEXITCODE
