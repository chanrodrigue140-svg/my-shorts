# ShortsPack v1 setup on a computer (no graphics card needed; Windows 10/11, 64-bit). Safe to run again: it only installs what is missing.
#   powershell -NoProfile -ExecutionPolicy Bypass -File setup\setup.ps1            check only, changes nothing
#   powershell -NoProfile -ExecutionPolicy Bypass -File setup\setup.ps1 -Install   install what is missing
# Prints one line per item (OK / MISSING / WARN). Exit code 0 = everything needed is there.
param([switch]$Install)
$Root = Split-Path $PSScriptRoot -Parent
$Engine = Join-Path $Root 'engine'
$Reqs = Join-Path $PSScriptRoot 'requirements.txt'
$script:bad = 0

function Update-SessionPath {   # a program installed a moment ago is not on this window's PATH yet
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') + ';' +
    (Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Links')
}
function Test-Run([scriptblock]$Cmd) {   # true when the command exists and ends without an error
  try { $global:LASTEXITCODE = 0; & $Cmd *> $null; return ($LASTEXITCODE -eq 0) } catch { return $false }
}
function Invoke-Item2([string]$Name, [scriptblock]$Test, [scriptblock]$Fix) {
  $ok = & $Test
  if (-not $ok -and $Install) {
    Write-Output "...     installing $Name"
    try { & $Fix | Out-Host } catch { Write-Output "        $($_.Exception.Message)" }
    Update-SessionPath
    $ok = & $Test
  }
  if ($ok) { Write-Output "OK      $Name" } else { Write-Output "MISSING $Name"; $script:bad++ }
}
function Install-Winget([string]$Id, [string]$Version) {
  $a = @('install', '--id', $Id, '-e', '--source', 'winget', '--accept-source-agreements', '--accept-package-agreements', '--disable-interactivity')
  if ($Version) { $a += @('--version', $Version) }
  & winget @a
}

Update-SessionPath

# --- the computer
$gpu = @(Get-CimInstance Win32_VideoController | ForEach-Object { $_.Name })
$script:hasGpu = [bool]($gpu -match 'NVIDIA|Radeon|Arc|Iris Xe')
if ($script:hasGpu) { Write-Output "OK      Graphics card: $($gpu -join ', ') (v1 draws on the processor; the v2 pack uses this card)" }
else { Write-Output "WARN    Graphics card: $($gpu -join ', '). No graphics card needed: v1 draws on the processor." }
$free = [math]::Round((Get-Item $Root).PSDrive.Free / 1GB)
if ($free -ge 8) { Write-Output "OK      Free disk space: $free GB" } else { Write-Output "WARN    Free disk space: $free GB. 8 GB or more is recommended." }
if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
  Write-Output 'WARN    winget (the Windows installer) is not here. Get "App Installer" from the Microsoft Store to let setup install programs.'
}

# --- programs (the versions this pack was made with)
Invoke-Item2 'Node.js (20 or newer)' { Test-Run { node -e "process.exit(+process.versions.node.split('.')[0] >= 20 ? 0 : 1)" } } { Install-Winget 'OpenJS.NodeJS.24' }
Invoke-Item2 'Python 3.13' { Test-Run { py -3.13 --version } } { Install-Winget 'Python.Python.3.13' }
Invoke-Item2 'FFmpeg' { (Test-Run { ffmpeg -version }) -and (Test-Run { ffprobe -version }) } { Install-Winget 'Gyan.FFmpeg' }

# --- parts inside the pack
Invoke-Item2 'Python tools + Whisper (numpy, Pillow, OpenCV, faster-whisper)' { Test-Run { py -3.13 -c 'import numpy, PIL, cv2, faster_whisper' } } { py -3.13 -m pip install --disable-pip-version-check -r $Reqs }
Invoke-Item2 'Video engine (Remotion)' { Test-Path (Join-Path $Engine 'node_modules\@remotion\cli\remotion-cli.js') } {
  Push-Location $Engine; try { npm.cmd ci --no-fund --no-audit } finally { Pop-Location }
}
Invoke-Item2 'Remotion browser' { [bool](Get-ChildItem (Join-Path $Engine 'node_modules\.remotion') -Recurse -Filter 'chrome-headless-shell.exe' -ErrorAction SilentlyContinue) } {
  Push-Location $Engine; try { node node_modules\@remotion\cli\remotion-cli.js browser ensure } finally { Pop-Location }
}
# engine/.gl tells engine/make.mjs how to draw: angle = the graphics card (v2 PC quality), swangle = the processor (v1 quality)
$gl = Join-Path $Engine '.gl'
if ($Install -and (Test-Path $Engine)) { Set-Content -Path $gl -Value 'swangle' -Encoding ascii }

if ($script:bad) {
  if ($Install) { Write-Output "`n$script:bad item(s) still missing." } else { Write-Output "`n$script:bad item(s) missing. Run again with -Install to install them." }
  exit 1
}
Write-Output "`nEverything is installed."
exit 0
