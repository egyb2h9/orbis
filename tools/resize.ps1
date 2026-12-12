# Resize every image in a folder to fit within MaxW x MaxH and save it as a JPEG in another folder.
# usage: powershell -File resize.ps1 <inDir> <outDir> [MaxW] [MaxH] [Quality]
param([string]$In, [string]$Out, [int]$MaxW = 820, [int]$MaxH = 640, [int]$Quality = 80)
Add-Type -AssemblyName System.Drawing
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)
New-Item -ItemType Directory -Force $Out | Out-Null
Get-ChildItem $In -File | ForEach-Object {
  $src = [System.Drawing.Image]::FromFile($_.FullName)
  $s = [Math]::Min(1.0, [Math]::Min($MaxW / $src.Width, $MaxH / $src.Height))
  $w = [int][Math]::Round($src.Width * $s); $h = [int][Math]::Round($src.Height * $s)
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.Clear([System.Drawing.Color]::FromArgb(10, 20, 40))
  $g.DrawImage($src, 0, 0, $w, $h)
  $name = [System.IO.Path]::GetFileNameWithoutExtension($_.Name) + '.jpg'
  $bmp.Save((Join-Path $Out $name), $codec, $ep)
  $g.Dispose(); $bmp.Dispose(); $src.Dispose()
  "$name ${w}x${h}"
}
