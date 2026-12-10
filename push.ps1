# 一键把 yan-dock 推到你自己的 GitHub 仓库（Windows / PowerShell）
# 用法：在 PowerShell 里执行
#   .\push.ps1 https://github.com/momoko757/yan-dock.git
# 需要：本机已装 git；push 时它会自己弹窗/提示输入 GitHub 账号和 token（token 你自己输，不经过我）

param([Parameter(Mandatory=$true)][string]$RepoUrl)

Set-Location $PSScriptRoot

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Host "没装 git。先装：https://git-scm.com/download/win" -ForegroundColor Red
  exit 1
}

if (-not (Test-Path .git)) { git init | Out-Host }
git add . | Out-Host
$msg = "yan-dock 0.4.0：状态机 + 称呼 + 记忆 + 视频段（小喵在片子里，我是砚）"
git commit -m $msg | Out-Host

$hasOrigin = (git remote 2>$null) -contains "origin"
if ($hasOrigin) { git remote set-url origin $RepoUrl | Out-Host } else { git remote add origin $RepoUrl | Out-Host }

git branch -M main | Out-Host
Write-Host "开始推送（会要你输 GitHub 账号和 token，token 自己输，别发给任何人）" -ForegroundColor Yellow
git push -u origin main
Write-Host "推完检查：$RepoUrl" -ForegroundColor Green
