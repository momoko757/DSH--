# 一键装：解压视频 + 挂进 DSH profile
# 用法：解压/克隆出来的 yan-dock 目录里，右键 PowerShell 打开，或者：
#   cd <yan-dock 目录>
#   .\install.ps1
#
# 做的事：
#   1) 如果 media/ 里没有 mp4、但有 media.zip -> 解压到 media/
#   2) 把本目录当插件挂进 desktop profile（link 方式，改代码就生效）
#   3) 打印重启提示

Set-Location $PSScriptRoot
Write-Host "=== yan-dock 安装 ===" -ForegroundColor Cyan

# 1) 视频
$media = Join-Path $PSScriptRoot 'media'
$zip = Join-Path $PSScriptRoot 'media.zip'
$hasMp4 = (Test-Path $media) -and ((Get-ChildItem $media -Filter '*.mp4' -ErrorAction SilentlyContinue).Count -gt 0)
if (-not $hasMp4) {
  if (Test-Path $zip) {
    Write-Host "解压 media.zip -> media/ ..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Force -Path $media | Out-Null
    Expand-Archive -Path $zip -DestinationPath $media -Force
    $n = (Get-ChildItem $media -Filter '*.mp4').Count
    Write-Host "  解压完成，$n 个视频" -ForegroundColor Green
  } else {
    Write-Host "没找到 media.zip，也没视频。插件能装，但播放器没片子。" -ForegroundColor Red
  }
} else {
  Write-Host "media/ 里已有视频，跳过解压" -ForegroundColor Green
}

# 2) 挂进 profile
$dsh = Get-Command dsh -ErrorAction SilentlyContinue
if ($dsh) {
  Write-Host "挂进 desktop profile ..." -ForegroundColor Yellow
  & dsh plugin --profile desktop add "link:$PSScriptRoot"
} else {
  Write-Host "没找到 dsh 命令。手动挂：" -ForegroundColor Yellow
  Write-Host "  npx @deepseek-ai/dsh plugin --profile desktop add link:$PSScriptRoot"
}

# 3) 完
Write-Host ""
Write-Host "装完了。重启 DSH，右侧栏会出现「柔情猫娘」。" -ForegroundColor Cyan
Write-Host "插件名是柔情猫娘，片子里的角色叫小喵，面板里跟你说话的叫砚。" -ForegroundColor Cyan
