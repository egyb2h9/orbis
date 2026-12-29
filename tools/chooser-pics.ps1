# Makes data/chooser.jpg: the small pictures in the quiz chooser, 8 across, 144 px each.
# The order here must match the numbers in QZ (index.html). Photo credits are in About: update them if a photo changes.
# usage (from the Orbis folder): powershell -ExecutionPolicy Bypass -File tools/chooser-pics.ps1
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
# a photo in data/wonders, "sea:" and a place on the map of the sea floor, or "longitude,latitude,width in degrees" cut from the satellite picture
$list = 'arch-alhambra','art-mask-of-tutankhamun','fest-barranquilla-carnival','instrument-balafon','textile-batik','boat-chundan-vallam','sport-buzkashi','lit-divine-comedy',
  'story-wayang','nature-angel-falls','animal-aldabra-giant-tortoise','plant-african-violet','peak-aconcagua','falls-gullfoss','nature-arenal-volcano','prod-almonds',
  'gi-canastra-cheese','20,5,70','-60,-12,60','110,20,60','31,28,24','31.5,24,18','33,-1,14','39,21,30',
  '-5.5,36,8','-78,20,18','86,29,18','16,-22,18','-19,65,14','75,34,40','120,2,40','20,12,34',
  'insect-malabar-banded-peacock','sealife-seadragon','sea:-32,24,72'
$n = 144; $cols = 8
$out = New-Object System.Drawing.Bitmap(($cols * $n), ([int][Math]::Ceiling($list.Count / $cols) * $n))
$g = [System.Drawing.Graphics]::FromImage($out)
$g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
$attr = New-Object System.Drawing.Imaging.ImageAttributes; $attr.SetWrapMode('TileFlipXY')
$earth = [System.Drawing.Image]::FromFile("$root\data\earth.jpg")
for ($i = 0; $i -lt $list.Count; $i++) {
  $to = New-Object System.Drawing.Rectangle((($i % $cols) * $n), ([int][Math]::Floor($i / $cols) * $n), $n, $n)
  if ($list[$i] -match '^sea:') {
    $p = $list[$i].Substring(4).Split(',') | ForEach-Object { [double]$_ }; $sea = [System.Drawing.Image]::FromFile("$root\data\seabed.jpg"); $k = $sea.Width / 360
    $g.DrawImage($sea, $to, [single](($p[0] - $p[2] / 2 + 180) * $k), [single]((90 - $p[1] - $p[2] / 2) * $k), [single]($p[2] * $k), [single]($p[2] * $k), 'Pixel', $attr); $sea.Dispose()
  } elseif ($list[$i] -match '^-?[\d.]+,') {
    $p = $list[$i].Split(',') | ForEach-Object { [double]$_ }; $k = $earth.Width / 360
    $g.DrawImage($earth, $to, [single](($p[0] - $p[2] / 2 + 180) * $k), [single]((90 - $p[1] - $p[2] / 2) * $k), [single]($p[2] * $k), [single]($p[2] * $k), 'Pixel', $attr)
  } else {
    $s = [System.Drawing.Image]::FromFile("$root\data\wonders\$($list[$i]).jpg"); $m = [Math]::Min($s.Width, $s.Height)
    $g.DrawImage($s, $to, [single](($s.Width - $m) / 2), [single](($s.Height - $m) / 2), [single]$m, [single]$m, 'Pixel', $attr); $s.Dispose()
  }
}
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]82)
$out.Save("$root\data\chooser.jpg", $codec, $ep)
"$($list.Count) pictures, $((Get-Item "$root\data\chooser.jpg").Length) bytes"
