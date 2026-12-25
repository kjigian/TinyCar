$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force check | Out-Null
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

Add-Type -AssemblyName System.Windows.Forms
$screenWidth = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Width
function Car { $at = "$(Get-Content "$report.car" -Raw -ErrorAction SilentlyContinue)".Trim() -split ' '; if ($at.Count -eq 3) { ,([int[]]$at) } else { Start-Sleep -Milliseconds 20; Car } }
$report = Join-Path (Resolve-Path check) 'drag.json'
$app = Start-Process -FilePath (Resolve-Path node_modules/electron/dist/electron.exe) -ArgumentList '.', "--smoke-test=`"$report`"", '--smoke-drag' -PassThru
$null = $app.Handle
$clock = [Diagnostics.Stopwatch]::StartNew()
while (-not (Test-Path "$report.car") -and $clock.Elapsed.TotalSeconds -lt 40) { Start-Sleep -Milliseconds 100 }
$began = [Diagnostics.Stopwatch]::StartNew(); Start-Sleep -Seconds 6
function Lift($what) {
  $one = Car; Start-Sleep -Seconds 1; $two = Car; Start-Sleep -Seconds 1; $three = Car
  Write-Host "LIFT $([int]$began.Elapsed.TotalSeconds)s  car at x $($one[0]), $($two[0]), $($three[0]) a second apart"
  $clock = [Diagnostics.Stopwatch]::StartNew()
  do { Start-Sleep -Milliseconds 100; $car = Car } while (($car[0] -lt 80 -or $car[0] -gt $screenWidth - 250) -and $clock.Elapsed.TotalSeconds -lt 60)
  1..14 | ForEach-Object { $car = Car; $null = [Win.Input]::SetCursorPos($car[0], $car[1]); Start-Sleep -Milliseconds 60 }
  $title = [Win.Input]::TitleAt($car[0], $car[1])
  [Win.Input]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 80
  $goal = $car[2] + 60
  1..40 | ForEach-Object { $null = [Win.Input]::SetCursorPos($car[0], [int]($car[1] + ($goal - $car[1]) * $_ / 40)); Start-Sleep -Milliseconds 25 }
  Start-Sleep -Milliseconds 500
  $up = Car
  [Win.Input]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
  $null = [Win.Input]::SetCursorPos(5, 5)
  Write-Host "LIFT $what | click lands on '$title' | started at y $($car[1]), lifted to y $($up[1]) | $(if ($up[1] -lt $car[1] - 200) { 'WORKS' } else { 'BROKEN' })"
  Start-Sleep -Seconds 5
}
$cover = @'
Add-Type -AssemblyName System.Windows.Forms
$form = New-Object System.Windows.Forms.Form
$form.Text = 'Full screen'; $form.FormBorderStyle = 'None'; $form.BackColor = 'Black'
$form.StartPosition = 'Manual'; $form.Bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $form.TopMost = $true
$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 5000; $timer.Add_Tick({ $form.Close() }); $timer.Start()
$null = $form.ShowDialog()
'@

function Cover($click) {
  $game = Start-Process powershell.exe -ArgumentList '-NoProfile', '-STA', '-EncodedCommand', ([Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($cover))) -PassThru
  $clock = [Diagnostics.Stopwatch]::StartNew()
  while (-not [Win.Input]::Exists('Full screen') -and $clock.Elapsed.TotalSeconds -lt 30) { Start-Sleep -Milliseconds 200 }
  Start-Sleep -Milliseconds 500
  if ($click) { $null = [Win.Input]::SetCursorPos(400, 300); [Win.Input]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); [Win.Input]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero) }
  $null = $game.WaitForExit(40000)
  Start-Sleep -Seconds 3
}
Lift 'at the start'
Lift 'a second time'
Cover $false
Lift 'after a full-screen window'
Lift 'after a full-screen window, again'
Cover $true
Lift 'after clicking a full-screen window'
Lift 'after clicking a full-screen window, again'
$null = [Win.Input]::SetCursorPos(300, 200); [Win.Input]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); [Win.Input]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Seconds 1
Lift 'after clicking the desktop'
Set-Content "$report.finished" 'yes'
$null = $app.WaitForExit(20000); if (-not $app.HasExited) { $app.Kill() }
Get-Content "$report.log"
Get-Content $report
