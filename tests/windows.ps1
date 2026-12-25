# Installs the freshly built app the way a friend would, runs its self-check, and presses some keys.
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force check | Out-Null
$report = Join-Path (Resolve-Path check) 'report.json'

function Install {
  $setup = Start-Process -FilePath (Resolve-Path dist/Tiny-Car-Setup.exe) -ArgumentList '/S' -PassThru -Wait
  if ($setup.ExitCode -ne 0) { throw "The installer failed with code $($setup.ExitCode)" }
}

Write-Host 'Installing'
Install
$exe = Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Filter 'Tiny Car.exe' | Select-Object -First 1
if (-not $exe) { throw 'The installer finished, but Tiny Car.exe is not there' }
if (-not (Test-Path (Join-Path $exe.DirectoryName 'resources\app-update.yml'))) { throw 'This build would not know where to look for updates' }

Write-Host "Running $($exe.FullName)"
$app = Start-Process -FilePath $exe.FullName -ArgumentList "--smoke-test=`"$report`"", '--smoke-hold' -PassThru
$null = $app.Handle # keeps the exit code readable afterwards

Add-Type -Namespace Win -Name Input -MemberDefinition @'
[DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, System.UIntPtr extra);
[DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
[DllImport("user32.dll")] public static extern void mouse_event(uint what, int x, int y, uint data, System.UIntPtr extra);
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
// Holds F15 down the way a keyboard does: once, a pause, and then about 30 times a second until it's let go.
public static void Hold(int ms) {
  System.Diagnostics.Stopwatch clock = System.Diagnostics.Stopwatch.StartNew();
  double next = 500;
  keybd_event(0x7E, 0, 0, System.UIntPtr.Zero);
  while (clock.ElapsedMilliseconds < ms) {
    if (clock.Elapsed.TotalMilliseconds >= next) { keybd_event(0x7E, 0, 0, System.UIntPtr.Zero); next += 33.3; }
    System.Threading.Thread.Sleep(0);
  }
  keybd_event(0x7E, 0, 2, System.UIntPtr.Zero);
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

# A held key: the app counts what it makes of it between these two files.
Start-Sleep -Seconds 3
Set-Content "$report.holding" 'yes'
Start-Sleep -Milliseconds 1200
[Win.Input]::Hold(8000)
Set-Content "$report.released" 'yes'

# Something else covers the whole screen for a few seconds, the way a game does.
$cover = @'
Add-Type -AssemblyName System.Windows.Forms
$form = New-Object System.Windows.Forms.Form
$form.Text = 'Full screen'; $form.FormBorderStyle = 'None'; $form.BackColor = 'Black'
$form.StartPosition = 'Manual'; $form.Bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $form.TopMost = $true
$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 9000; $timer.Add_Tick({ $form.Close() }); $timer.Start()
$null = $form.ShowDialog()
'@
$game = Start-Process powershell.exe -ArgumentList '-NoProfile', '-STA', '-EncodedCommand', ([Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($cover))) -PassThru
$clock = [Diagnostics.Stopwatch]::StartNew()
while (-not [Win.Input]::Exists('Full screen') -and $clock.Elapsed.TotalSeconds -lt 30) { Start-Sleep -Milliseconds 200 }
Start-Sleep -Milliseconds 500
$null = [Win.Input]::SetCursorPos(400, 300) # a click brings it to the front, like clicking into a game
[Win.Input]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); [Win.Input]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
Start-Sleep -Seconds 2
Write-Host "In front of everything: '$([Win.Input]::TitleAt(400, 300))'. At the bottom: '$([Win.Input]::TitleAt(400, [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Height - 5))'"
$null = $game.WaitForExit(40000)
Write-Host "Covered the screen: $($clock.Elapsed.TotalSeconds -lt 40)"
Start-Sleep -Seconds 3

# The menu opens from anywhere with Ctrl+Alt+C, and closes with it too.
function Shortcut {
  foreach ($key in 0x11, 0x12, 0x43) { [Win.Input]::keybd_event($key, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 40 }
  foreach ($key in 0x43, 0x12, 0x11) { [Win.Input]::keybd_event($key, 0, 2, [UIntPtr]::Zero); Start-Sleep -Milliseconds 40 }
}
function MenuIs($open) {
  $clock = [Diagnostics.Stopwatch]::StartNew()
  while ([Win.Input]::Exists('Tiny Car menu') -ne $open) {
    if ($clock.Elapsed.TotalSeconds -gt 15) { return $false }
    Start-Sleep -Milliseconds 100
  }
  $true
}
Shortcut
$menuOpened = MenuIs $true
Start-Sleep -Seconds 2
try {
  $picture = New-Object System.Drawing.Bitmap $area.Width, $area.Height
  [System.Drawing.Graphics]::FromImage($picture).CopyFromScreen($area.Location, [System.Drawing.Point]::Empty, $area.Size)
  $picture.Save((Join-Path (Resolve-Path check) 'menu.png'))
} catch { Write-Host "No picture of the menu: $_" }
Shortcut
$menuClosed = MenuIs $false
Write-Host "Ctrl+Alt+C opened the menu: $menuOpened, and closed it: $menuClosed"

Set-Content "$report.looked" 'yes'

# Drag the car to the top of the screen with the real mouse, and let go.
function Car { $at = "$(Get-Content "$report.car" -Raw -ErrorAction SilentlyContinue)".Trim() -split ' '; if ($at.Count -eq 3) { ,([int[]]$at) } else { Start-Sleep -Milliseconds 20; Car } }
$clock = [Diagnostics.Stopwatch]::StartNew()
while (-not (Test-Path "$report.car") -and $clock.Elapsed.TotalSeconds -lt 40) { Start-Sleep -Milliseconds 100 }
$screenWidth = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Width
do { Start-Sleep -Milliseconds 100; $car = Car } while (($car[0] -lt 80 -or $car[0] -gt $screenWidth - 200) -and $clock.Elapsed.TotalSeconds -lt 60)
1..12 | ForEach-Object { $car = Car; $null = [Win.Input]::SetCursorPos($car[0], $car[1]); Start-Sleep -Milliseconds 60 } # stay on it while it drives
[Win.Input]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero) # left button down
Start-Sleep -Milliseconds 80
$goal = $car[2] + 60
1..40 | ForEach-Object { $null = [Win.Input]::SetCursorPos($car[0], [int]($car[1] + ($goal - $car[1]) * $_ / 40)); Start-Sleep -Milliseconds 25 }
Start-Sleep -Milliseconds 600
try {
  $picture = New-Object System.Drawing.Bitmap $area.Width, $area.Height
  [System.Drawing.Graphics]::FromImage($picture).CopyFromScreen($area.Location, [System.Drawing.Point]::Empty, $area.Size)
  $picture.Save((Join-Path (Resolve-Path check) 'lifted.png'))
} catch { Write-Host "No picture of the lift: $_" }
Set-Content "$report.held" 'yes'
$clock.Restart()
while (-not (Test-Path "$report.seen") -and -not $app.HasExited -and $clock.Elapsed.TotalSeconds -lt 20) { Start-Sleep -Milliseconds 100 }
[Win.Input]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero) # and up
Set-Content "$report.dropped" 'yes'
$null = [Win.Input]::SetCursorPos(5, 5)
if (-not $app.WaitForExit(90000)) { $app.Kill(); throw 'The app did not finish its self-check' }
if (-not (Test-Path $report)) { throw 'The app closed without writing a report' }
Get-Content $report
$found = Get-Content $report -Raw | ConvertFrom-Json
if (-not $found.ok) { throw "Self-check failed: $($found.problems -join '; ')" }
if ($found.activitySeen -eq 0) { throw 'The app did not notice the test key presses, so typing would not give gas' }
if (-not $strip) { throw 'Could not find the strip window' }
if (-not $menuOpened -or -not $menuClosed) { throw 'Ctrl+Alt+C does not open and close the menu' }
if ($behind -eq 'Tiny Car') { throw 'The strip is swallowing clicks meant for the window behind it' }

# Again at 150%, the way most laptops are set: right-click the car for the menu, then drag it up three times.
$report = Join-Path (Resolve-Path check) 'drag.json'
$app = Start-Process -FilePath $exe.FullName -ArgumentList "--smoke-test=`"$report`"", '--smoke-drag', '--force-device-scale-factor=1.5' -PassThru
$null = $app.Handle
$clock = [Diagnostics.Stopwatch]::StartNew()
while (-not (Test-Path "$report.car") -and $clock.Elapsed.TotalSeconds -lt 40) { Start-Sleep -Milliseconds 100 }
Start-Sleep -Seconds 6
function Hover {
  $clock = [Diagnostics.Stopwatch]::StartNew()
  do { Start-Sleep -Milliseconds 100; $car = Car } while (($car[0] -lt 120 -or $car[0] -gt $screenWidth - 300) -and $clock.Elapsed.TotalSeconds -lt 60)
  1..14 | ForEach-Object { $car = Car; $null = [Win.Input]::SetCursorPos($car[0], $car[1]); Start-Sleep -Milliseconds 60 }
  ,$car
}
$null = Hover
[Win.Input]::mouse_event(8, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 60; [Win.Input]::mouse_event(16, 0, 0, 0, [UIntPtr]::Zero)
Start-Sleep -Seconds 3
Shortcut # closes it again, or it would cover the car on a screen this small
Start-Sleep -Seconds 1
Write-Host "Menu closed: $(-not [Win.Input]::Exists('Tiny Car menu'))"
1..3 | ForEach-Object {
  $car = Hover
  Write-Host "Drag $_ from $($car[0]), $($car[1]). The click lands on: '$([Win.Input]::TitleAt($car[0], $car[1]))'"
  [Win.Input]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero)
  Start-Sleep -Milliseconds 80
  1..40 | ForEach-Object { $null = [Win.Input]::SetCursorPos($car[0], [int]($car[1] + (100 - $car[1]) * $_ / 40)); Start-Sleep -Milliseconds 25 }
  Start-Sleep -Milliseconds 500
  [Win.Input]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
  # Click it on its way down as well. That once left the car deaf to clicks until a restart.
  $null = [Win.Input]::SetCursorPos(5, 5); Start-Sleep -Milliseconds 150
  1..5 | ForEach-Object { $c = Car; $null = [Win.Input]::SetCursorPos($c[0], $c[1] + 20); Start-Sleep -Milliseconds 25 }
  [Win.Input]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 60; [Win.Input]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
  $null = [Win.Input]::SetCursorPos(5, 5)
  Start-Sleep -Seconds 5
}
Set-Content "$report.finished" 'yes'
if (-not $app.WaitForExit(90000)) { $app.Kill(); throw 'The app did not finish the drag check' }
Get-Content $report
if (-not (Get-Content $report -Raw | ConvertFrom-Json).ok) { throw 'The car can not be dragged at 150%' }
Write-Host 'The app runs. Now making sure it can leave.'

# ---------- uninstalling ----------
$updater = "$env:LOCALAPPDATA\tiny-car-updater"
$data = "$env:APPDATA\Tiny Car"
$save = "$data\settings.json"
$traces = [ordered]@{
  'the app'            = { Test-Path $exe.DirectoryName }
  'the update files'   = { Test-Path $updater }
  'the desktop icon'   = { Test-Path (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Tiny Car.lnk') }
  'the Start menu'     = { Test-Path (Join-Path ([Environment]::GetFolderPath('Programs')) 'Tiny Car.lnk') }
  'Start with Windows' = { $null -ne (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -ErrorAction SilentlyContinue).'com.tinycar.app' }
  'the Installed apps list' = { [bool](Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like 'Tiny Car*' }) }
}
function Size($folder) { [math]::Round((Get-ChildItem $folder -Recurse -Force -File | Measure-Object Length -Sum).Sum / 1MB) }
function WaitFor($what, $seconds, $test) {
  $clock = [Diagnostics.Stopwatch]::StartNew()
  while (-not (& $test)) {
    if ($clock.Elapsed.TotalSeconds -gt $seconds) { throw "Gave up waiting: $what" }
    Start-Sleep -Milliseconds 300
  }
}
function Miles { (Get-Content $save -Raw | ConvertFrom-Json).miles } # starts at 123, and the car adds a little by cruising
# Everything has to be there first, or finding it gone would prove nothing.
function ExpectAll($when) {
  foreach ($name in $traces.Keys) { if (-not (& $traces[$name])) { throw "$when, this is missing: $name" } }
  if (-not (Test-Path $save)) { throw "$when, the save is missing" }
}
function ExpectGone($when, $keepsSave) {
  foreach ($name in $traces.Keys) { WaitFor "$when, this is still here: $name" 90 { -not (& $traces[$name]) } }
  Start-Sleep -Seconds 3 # long enough for a late write to give itself away
  if (Get-Process 'Tiny Car' -ErrorAction SilentlyContinue) { throw "$when, the app is still running" }
  if ($keepsSave) {
    $left = @(Get-ChildItem $data -Force | ForEach-Object Name)
    if ("$left" -ne 'settings.json') { throw "$when, expected only the save to stay but found: $left" }
    $miles = Miles
    if ([math]::Floor($miles) -ne 123) { throw "$when, the save was not kept as it was: $miles miles" }
    Write-Host "Save kept, at $miles miles"
  } elseif (Test-Path $data) { throw "$when, the save is still here" }
  if (Test-Path "$data.keep") { throw "$when, a temporary folder is still here" }
  Write-Host "$when`: nothing left$(if ($keepsSave) { ' but the save' })"
}
# A save with something to lose. An old lastVersion makes the app think it has just been updated.
function WriteSave($version) {
  New-Item -ItemType Directory -Force $data | Out-Null
  Set-Content $save "{ `"miles`": 123, `"nextDrop`": 9, `"lastVersion`": `"$version`" }"
}
function Leftover { New-Item -ItemType Directory -Force "$updater\pending" | Out-Null; Set-Content "$updater\pending\Tiny-Car-Setup.exe" 'old' }

Write-Host "Download $([math]::Round((Get-Item dist/Tiny-Car-Setup.exe).Length / 1MB)) MB, installed $(Size $exe.DirectoryName) MB, update files $(Size $updater) MB"

# 1. From the app, keeping the save, right after an update that left its download behind.
WriteSave '0.0.1'
Leftover
Start-Process -FilePath $exe.FullName -ArgumentList '--smoke-uninstall=keep'
WaitFor 'the finished update is cleared away' 11 { -not (Test-Path "$updater\pending") }
WaitFor 'Start with Windows is on' 5 $traces['Start with Windows']
ExpectAll 'Before uninstalling'
ExpectGone 'Uninstalled from the app, keeping the save' $true

# 2. Installing over the top is what an update does, and it must not lose anything.
Install
New-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'com.tinycar.app' -Value "`"$($exe.FullName)`"" -Force | Out-Null
Install
ExpectAll 'After updating'
if ([math]::Floor((Miles)) -ne 123) { throw "Updating changed the save: $(Miles) miles" }
Write-Host 'Updated: everything is still there'

# 3. From Windows Settings, which starts the uninstaller without /S. Answer its two questions: OK, then Yes.
Add-Type -Namespace Win -Name Dialogs -MemberDefinition @'
[DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern System.IntPtr FindWindowEx(System.IntPtr parent, System.IntPtr after, string kind, string title);
[DllImport("user32.dll")] static extern System.IntPtr GetDlgItem(System.IntPtr dialog, int id);
[DllImport("user32.dll")] static extern bool PostMessage(System.IntPtr window, uint message, System.IntPtr w, System.IntPtr l);
[DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(System.IntPtr window, System.Text.StringBuilder text, int size);
[DllImport("user32.dll")] static extern bool IsWindowVisible(System.IntPtr window);
public static string Open() {
  System.Text.StringBuilder all = new System.Text.StringBuilder();
  System.IntPtr dialog = System.IntPtr.Zero;
  while ((dialog = FindWindowEx(System.IntPtr.Zero, dialog, "#32770", null)) != System.IntPtr.Zero) {
    System.Text.StringBuilder text = new System.Text.StringBuilder(200);
    GetWindowText(dialog, text, 200);
    all.Append("[" + text + (IsWindowVisible(dialog) ? "" : " (hidden)") + "] ");
  }
  return all.ToString();
}
public static bool Press(int id) {
  System.IntPtr dialog = System.IntPtr.Zero;
  while ((dialog = FindWindowEx(System.IntPtr.Zero, dialog, "#32770", null)) != System.IntPtr.Zero) {
    System.IntPtr button = GetDlgItem(dialog, id);
    if (button != System.IntPtr.Zero) return PostMessage(dialog, 0x111, (System.IntPtr)id, button);
  }
  return false;
}
'@
Start-Process -FilePath (Join-Path $exe.DirectoryName 'Uninstall Tiny Car.exe')
WaitFor 'the uninstaller asks if you are sure' 30 { [Win.Dialogs]::Press(1) }
# A press can arrive before the question is ready for it, so OK is pressed again if it's still being asked.
try {
  WaitFor 'the uninstaller asks about the save' 90 { if ([Win.Dialogs]::Press(6)) { return $true }; if ([Win.Dialogs]::Press(1)) { Write-Host 'Pressed OK again' }; $false }
} catch {
  Write-Host "Questions on screen: $([Win.Dialogs]::Open())"
  Get-Process | Where-Object { $_.Path -like "$env:TEMP*" -or $_.Name -like '*Tiny*' -or $_.Name -like 'Un_*' } | ForEach-Object { Write-Host "Running: $($_.Name) $($_.Path)" }
  throw
}
ExpectGone 'Uninstalled from Windows Settings' $false

# 4. From the app, everything, with an update still waiting.
Install
WriteSave $found.version
Leftover
Start-Process -FilePath $exe.FullName -ArgumentList '--smoke-uninstall=all'
WaitFor 'Start with Windows is on' 11 $traces['Start with Windows']
ExpectAll 'Before uninstalling again'
ExpectGone 'Uninstalled from the app' $false

Write-Host 'All good'
