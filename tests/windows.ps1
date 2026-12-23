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
$app = Start-Process -FilePath $exe.FullName -ArgumentList "--smoke-test=`"$report`"", '--smoke-hold' -PassThru
$null = $app.Handle # keeps the exit code readable afterwards

Add-Type -Namespace Win -Name Input -MemberDefinition @'
[DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, System.UIntPtr extra);
[StructLayout(LayoutKind.Sequential)] public struct Info { public uint Size; public uint Time; }
[DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref Info info);
[StructLayout(LayoutKind.Sequential)] public struct Spot { public int X; public int Y; }
[DllImport("user32.dll")] static extern System.IntPtr WindowFromPoint(Spot spot);
[DllImport("user32.dll")] static extern System.IntPtr GetAncestor(System.IntPtr window, uint flags);
[DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(System.IntPtr window, System.Text.StringBuilder text, int size);
[DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern System.IntPtr FindWindow(string kind, string title);
public static string TitleAt(int x, int y) {
  Spot spot = new Spot(); spot.X = x; spot.Y = y;
  System.Text.StringBuilder text = new System.Text.StringBuilder(200);
  GetWindowText(GetAncestor(WindowFromPoint(spot), 2), text, 200);
  return text.ToString();
}
public static bool Exists(string title) { return FindWindow(null, title) != System.IntPtr.Zero; }
public static uint Last() { Info i = new Info(); i.Size = 8; return GetLastInputInfo(ref i) ? i.Time : 0; }
'@
# The app stays open until this script says it is done looking, so a slow machine can't miss it.
$waited = [Diagnostics.Stopwatch]::StartNew()
while (-not [Win.Input]::Exists('Tiny Car') -and -not $app.HasExited -and $waited.Elapsed.TotalSeconds -lt 40) { Start-Sleep -Milliseconds 250 }
Write-Host "Waited $([int]$waited.Elapsed.TotalSeconds)s for the strip"
Start-Sleep -Seconds 4
$before = [Win.Input]::Last()
1..12 | ForEach-Object {
  [Win.Input]::keybd_event(0x7E, 0, 0, [UIntPtr]::Zero) # F15: a real key press that does nothing
  [Win.Input]::keybd_event(0x7E, 0, 2, [UIntPtr]::Zero)
  Start-Sleep -Milliseconds 150
}

if ([Win.Input]::Last() -eq $before) { throw 'Windows ignored the test key presses, so this check proves nothing' }

# The strip covers this spot at the left edge, but a click there must land on whatever is behind it.
$strip = [Win.Input]::Exists('Tiny Car')
$behind = [Win.Input]::TitleAt(4, 600)
Write-Host "Strip found: $strip. A click beside the car lands on: '$behind'. App still running: $(-not $app.HasExited)"

# A picture of the whole desktop with the car on it. Nice to have, so it can't fail the check.
try {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $area = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $picture = New-Object System.Drawing.Bitmap $area.Width, $area.Height
  [System.Drawing.Graphics]::FromImage($picture).CopyFromScreen($area.Location, [System.Drawing.Point]::Empty, $area.Size)
  $picture.Save((Join-Path (Resolve-Path check) 'desktop.png'))
} catch { Write-Host "No desktop picture: $_" }

Set-Content "$report.looked" 'yes'
if (-not $app.WaitForExit(60000)) { $app.Kill(); throw 'The app did not finish its self-check' }
if (-not (Test-Path $report)) { throw 'The app closed without writing a report' }
Get-Content $report
$found = Get-Content $report -Raw | ConvertFrom-Json
if (-not $found.ok) { throw "Self-check failed: $($found.problems -join '; ')" }
if ($found.activitySeen -eq 0) { throw 'The app did not notice the test key presses, so typing would not give gas' }
if (-not $strip) { throw 'Could not find the strip window' }
if ($behind -eq 'Tiny Car') { throw 'The strip is swallowing clicks meant for the window behind it' }
Write-Host 'All good'
