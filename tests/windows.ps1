# Installs the freshly built app the way a friend would, runs its self-check, and presses some keys.
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force check | Out-Null
$report = Join-Path (Resolve-Path check) 'report.json'

Write-Host 'Installing'
$setup = Start-Process -FilePath (Resolve-Path dist/Tiny-Car-Setup.exe) -ArgumentList '/S' -PassThru -Wait
if ($setup.ExitCode -ne 0) { throw "The installer failed with code $($setup.ExitCode)" }
$exe = Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Filter 'Tiny Car.exe' | Select-Object -First 1
if (-not $exe) { throw 'The installer finished, but Tiny Car.exe is not there' }
if (-not (Test-Path (Join-Path $exe.DirectoryName 'resources\app-update.yml'))) { throw 'This build would not know where to look for updates' }

Write-Host "Running $($exe.FullName)"
$app = Start-Process -FilePath $exe.FullName -ArgumentList "--smoke-test=`"$report`"" -PassThru
$null = $app.Handle # keeps the exit code readable afterwards

Add-Type -Namespace Win -Name Input -MemberDefinition @'
[DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, System.UIntPtr extra);
[StructLayout(LayoutKind.Sequential)] public struct Info { public uint Size; public uint Time; }
[DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref Info info);
public static uint Last() { Info i = new Info(); i.Size = 8; return GetLastInputInfo(ref i) ? i.Time : 0; }
'@
Start-Sleep -Seconds 4
$before = [Win.Input]::Last()
1..12 | ForEach-Object {
  [Win.Input]::keybd_event(0x7E, 0, 0, [UIntPtr]::Zero) # F15: a real key press that does nothing
  [Win.Input]::keybd_event(0x7E, 0, 2, [UIntPtr]::Zero)
  Start-Sleep -Milliseconds 150
}

$after = [Win.Input]::Last()
Write-Host "Windows says the last input was at $before before the key presses and $after after them"

# A picture of the whole desktop with the car on it. Nice to have, so it can't fail the check.
try {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $area = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $picture = New-Object System.Drawing.Bitmap $area.Width, $area.Height
  [System.Drawing.Graphics]::FromImage($picture).CopyFromScreen($area.Location, [System.Drawing.Point]::Empty, $area.Size)
  $picture.Save((Join-Path (Resolve-Path check) 'desktop.png'))
} catch { Write-Host "No desktop picture: $_" }

if (-not $app.WaitForExit(60000)) { $app.Kill(); throw 'The app did not finish its self-check' }
if (-not (Test-Path $report)) { throw 'The app closed without writing a report' }
Get-Content $report
$found = Get-Content $report -Raw | ConvertFrom-Json
if (-not $found.ok) { throw "Self-check failed: $($found.problems -join '; ')" }
if ($found.activitySeen -eq 0) { Write-Host '::warning::The app ran, but it did not notice the test key presses' }
Write-Host 'All good'

# temporary: pictures in the log
foreach ($n in 'desktop.png','report.png') { $f = Join-Path check $n; if (Test-Path $f) { Add-Type -AssemblyName System.Drawing; $img = [System.Drawing.Image]::FromFile((Resolve-Path $f)); $j = Join-Path (Resolve-Path check) "$n.out"; if ($n -eq 'desktop.png') { $img.Save($j, [System.Drawing.Imaging.ImageFormat]::Jpeg) } else { $img.Save($j, [System.Drawing.Imaging.ImageFormat]::Png) }; $b = [Convert]::ToBase64String([IO.File]::ReadAllBytes($j)); for ($i = 0; $i -lt $b.Length; $i += 3000) { Write-Host "PIC:${n}:$($b.Substring($i, [Math]::Min(3000, $b.Length - $i)))" } } }
