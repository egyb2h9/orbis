# The small first pictures of the globe (data/light-*.jpg). They get the globe on screen quickly; the full pictures replace them a moment later.
# Run again if data/earth.jpg, water.png or topo.png ever changes: powershell -ExecutionPolicy Bypass -File tools/light-maps.ps1
Add-Type -AssemblyName System.Drawing
$data = Join-Path (Split-Path $PSScriptRoot) 'data'
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
foreach ($j in @(@('earth.jpg', 'light-earth.jpg', 1600, 72), @('water.png', 'light-water.jpg', 800, 75), @('topo.png', 'light-topo.jpg', 1024, 75))) {
  $src = [System.Drawing.Image]::FromFile((Join-Path $data $j[0])); $w = $j[2]; $h = [int]($w / 2)
  $bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb); $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $ia = New-Object System.Drawing.Imaging.ImageAttributes; $ia.SetWrapMode('TileFlipXY') # clean edges
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), 0, 0, $src.Width, $src.Height, 'Pixel', $ia)
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1); $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$j[3])
  $out = Join-Path $data $j[1]; $bmp.Save($out, $codec, $ep); $g.Dispose(); $bmp.Dispose(); $src.Dispose()
  "$($j[1]) ${w}x${h} $([math]::Round((Get-Item $out).Length / 1024)) KB"
}
