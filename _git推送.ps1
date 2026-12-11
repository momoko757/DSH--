# 提交并推送到 GitHub。凭据只从本机 ~/.git-credentials 读，不写进任何仓库文件、不打印 token。
param([string]$Msg = "auto push")
$git = 'D:\Git\cmd\git.exe'
$cred = Join-Path $env:USERPROFILE '.git-credentials'
Set-Location $PSScriptRoot
& $git add -A
if (-not (& $git status --porcelain)) { "没有改动，跳过"; exit 0 }
& $git commit -m $Msg | Select-Object -Last 1
$line = (Get-Content $cred -TotalCount 1).Trim()
$m = [regex]::Match($line, '^https://([^:]+):([^@]+)@github\.com$')
if (-not $m.Success) { "凭据格式不认识，停止"; exit 1 }
$url = "https://" + $m.Groups[1].Value + ":" + $m.Groups[2].Value + "@github.com/momoko757/DSH--.git"
$env:GIT_TERMINAL_PROMPT = '0'
$out = & $git -c http.sslBackend=openssl -c credential.helper= push $url main 2>&1
$out | ForEach-Object { $_.ToString().Replace($m.Groups[2].Value, '***') } | Select-Object -Last 4
exit $LASTEXITCODE
