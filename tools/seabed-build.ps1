# The second step of tools/seabed-build.mjs: .bmp to .jpg.   powershell -File tools/seabed-build.ps1 in.bmp out.jpg 80
param([string]$In, [string]$Out, [int]$Q = 80)
Add-Type -AssemblyName System.Drawing
$im = [System.Drawing.Image]::FromFile($In); $c = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$p = New-Object System.Drawing.Imaging.EncoderParameters 1; $p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]$Q)
$im.Save($Out, $c, $p); $im.Dispose()
