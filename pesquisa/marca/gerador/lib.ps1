Add-Type -AssemblyName System.Drawing

# Accented letters come from char codes so these files stay ASCII (PowerShell 5.1 reads them as ANSI).
# Note: PowerShell variable names and hashtable keys ignore case.
function T([string]$s) {
  $map = @{ '{o_}' = 0x00F3; '{e_}' = 0x00E9; '{e^}' = 0x00EA; '{i_}' = 0x00ED; '{Iac}' = 0x00CD; '{a_}' = 0x00E1; '{agr}' = 0x00E0; '{at}' = 0x00E3; '{c_}' = 0x00E7; '{dot}' = 0x00B7; '{laq}' = 0x00AB; '{raq}' = 0x00BB; '{copy}' = 0x00A9 }
  foreach ($k in $map.Keys) { $s = $s.Replace($k, [string][char]$map[$k]) }
  return $s
}

function Col([string]$hex) { return [System.Drawing.ColorTranslator]::FromHtml($hex) }
$TINTA = Col '#1F2A44'
$AREIA = Col '#F7F2EA'
$LUZ = Col '#F2A65A'
$GRAFITE = Col '#5E6270'
$BRANCO = Col '#FFFFFF'
$BORDA = Col '#E8E0D2'
$SOMBRA = Col '#EAE2D5'
$CREME_ESC = Col '#E3DBCD'
$PSI = Col '#6E5BA8'
$PSI_CLARO = Col '#ECE7F5'
$PSI_CHIP = Col '#F1EDF9'
$PSI_TXT = Col '#4F3F8C'
$NUT = Col '#557229'
$FIS = Col '#2C6E9E'
$FAL = Col '#B2456E'

$FONTDIR = Join-Path (Split-Path $PSScriptRoot -Parent) 'letras'
$script:PFCS = New-Object System.Collections.ArrayList
function Load-Fam([string]$file) {
  $pfc = New-Object System.Drawing.Text.PrivateFontCollection
  $pfc.AddFontFile((Join-Path $FONTDIR $file))
  [void]$script:PFCS.Add($pfc)
  return $pfc.Families[0]
}
$F_SERIF = Load-Fam 'Fraunces-600.ttf'
$F_SERIF_MED = Load-Fam 'Fraunces-500.ttf'
$F_INTER = Load-Fam 'Inter-400.ttf'
$F_INTER_SB = Load-Fam 'Inter-600.ttf'

$REG = [int][System.Drawing.FontStyle]::Regular
$MB = New-Object System.Drawing.Bitmap(1, 1)
$MG = [System.Drawing.Graphics]::FromImage($MB)
$MG.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias

function SF { return [System.Drawing.StringFormat]::GenericTypographic }
function Br($c) { return New-Object System.Drawing.SolidBrush($c) }
function PF([float]$x, [float]$y) { return New-Object System.Drawing.PointF($x, $y) }
function RF([float]$x, [float]$y, [float]$w, [float]$h) { return New-Object System.Drawing.RectangleF($x, $y, $w, $h) }

# Clip helpers that keep any clip already in place
function Push-Clip($g, $shape) {
  $saved = $g.Clip
  $g.SetClip($shape, [System.Drawing.Drawing2D.CombineMode]::Intersect)
  return $saved
}
function Pop-Clip($g, $saved) { $g.Clip = $saved }

function RoundRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = 2 * $r
  $p.AddArc($x, $y, $d, $d, [float]180, [float]90)
  $p.AddArc([float]($x + $w - $d), $y, $d, $d, [float]270, [float]90)
  $p.AddArc([float]($x + $w - $d), [float]($y + $h - $d), $d, $d, [float]0, [float]90)
  $p.AddArc($x, [float]($y + $h - $d), $d, $d, [float]90, [float]90)
  $p.CloseFigure()
  return $p
}

function Card($g, [float]$x, [float]$y, [float]$w, [float]$h, [float]$r, $fill, [bool]$border) {
  $p = RoundRect $x $y $w $h $r
  $g.FillPath((Br $fill), $p)
  if ($border) {
    $pen = New-Object System.Drawing.Pen($BORDA, [float]1.2)
    $g.DrawPath($pen, $p)
  }
}

function TextPath([string]$text, $fam, [float]$size, [float]$x, [float]$y) {
  # Winding: the static fonts have overlapping contours (t, f, A) that the default fill mode leaves hollow
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
  $p.AddString($text, $fam, $REG, $size, (PF $x $y), (SF))
  return $p
}

function Text-Width([string]$text, $fam, [float]$size) { return (TextPath $text $fam $size 0 0).GetBounds().Width }

function Txt($g, [string]$text, $fam, [float]$size, [float]$x, [float]$y, $color) {
  $g.FillPath((Br $color), (TextPath $text $fam $size $x $y))
}

function TxtCenter($g, [string]$text, $fam, [float]$size, [float]$cx, [float]$y, $color) {
  $b = (TextPath $text $fam $size 0 0).GetBounds()
  $g.FillPath((Br $color), (TextPath $text $fam $size ([float]($cx - ($b.X + $b.Width / 2))) $y))
}

function TxtRight($g, [string]$text, $fam, [float]$size, [float]$right, [float]$y, $color) {
  $b = (TextPath $text $fam $size 0 0).GetBounds()
  $g.FillPath((Br $color), (TextPath $text $fam $size ([float]($right - ($b.X + $b.Width))) $y))
}

function TxtBox($g, [string]$text, $fam, [float]$size, [float]$x, [float]$y, [float]$w, [float]$h, $color) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
  $sf = New-Object System.Drawing.StringFormat
  $p.AddString($text, $fam, $REG, $size, (RF $x $y $w $h), $sf)
  $g.FillPath((Br $color), $p)
}

# Text laid out from (x, y); the accent of the letter at idx (if >= 0) gets the accent colour
function Draw-TextAccent($g, [string]$text, $fam, [float]$size, [float]$x, [float]$y, $body, $accent, [int]$idx) {
  $p = TextPath $text $fam $size $x $y
  $g.FillPath((Br $body), $p)
  if ($idx -lt 0) { return }
  $font = New-Object System.Drawing.Font($fam, $size, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $sf = SF
  $sf.SetMeasurableCharacterRanges([System.Drawing.CharacterRange[]]@((New-Object System.Drawing.CharacterRange($idx, 1))))
  $regs = $MG.MeasureCharacterRanges($text, $font, (RF 0 0 20000 4000), $sf)
  $box = $regs[0].GetBounds($MG)
  $oTop = $y + (TextPath 'o' $fam $size 0 0).GetBounds().Y
  $top = $y - $size
  $saved = Push-Clip $g (RF ($x + $box.X - 1) $top ($box.Width + 2) ($oTop - $top - $size * 0.015))
  $g.FillPath((Br $accent), $p)
  Pop-Clip $g $saved
}

# Same, but positioned by the ink: ink starts at inkLeft and is centred on inkCY
function Draw-Wordmark($g, [string]$text, $fam, [float]$size, [float]$inkLeft, [float]$inkCY, $body, $accent, [int]$idx) {
  $b = (TextPath $text $fam $size 0 0).GetBounds()
  Draw-TextAccent $g $text $fam $size ([float]($inkLeft - $b.X)) ([float]($inkCY - ($b.Y + $b.Height / 2))) $body $accent $idx
}

# ---------- Symbol A: the o aberto ----------
$O_ACUTE = T '{o_}'
$script:O_RATIO = $null
function O-Ratio {
  if ($null -eq $script:O_RATIO) {
    $b = (TextPath $O_ACUTE $F_SERIF 1000 0 0).GetBounds()
    $script:O_RATIO = $b.Width / $b.Height
  }
  return $script:O_RATIO
}

function Sym-O($g, [float]$cx, [float]$cy, [float]$size, [string]$variant, $accent) {
  $inkH = 0.82 * $size
  $body = if ($variant -eq 'light') { $TINTA } else { $AREIA }
  $p = TextPath $O_ACUTE $F_SERIF 1000 0 0
  $b = $p.GetBounds()
  $bo = (TextPath 'o' $F_SERIF 1000 0 0).GetBounds()
  $k = $inkH / $b.Height
  $tx = $cx - ($b.X + $b.Width / 2) * $k
  $ty = $cy - ($b.Y + $b.Height / 2) * $k
  $m = New-Object System.Drawing.Drawing2D.Matrix
  $m.Translate([float]$tx, [float]$ty)
  $m.Scale([float]$k, [float]$k)
  $p.Transform($m)
  $g.FillPath((Br $body), $p)
  $oTop = $ty + $bo.Y * $k
  $top = $cy - 2 * $inkH
  $saved = Push-Clip $g (RF ($cx - 2 * $inkH) $top (4 * $inkH) ($oTop - $top - $inkH * 0.012))
  $g.FillPath((Br $accent), $p)
  Pop-Clip $g $saved
}

# ---------- Symbol B: azulejo ----------
# Four tiles; a ring crosses them like a classic tile pattern; the top-right quarter takes the accent.
# 'light' = navy tiles for light backgrounds, 'dark' = sand tiles for navy backgrounds.
# Under 40 px it becomes one tile, without grout or corner motifs, so it stays readable.
function Sym-Azulejo($g, [float]$cx, [float]$cy, [float]$size, [string]$variant, $accent) {
  $s = $size / 200.0
  if ($variant -eq 'light') { $tileC = $TINTA; $patC = $AREIA } else { $tileC = $AREIA; $patC = $TINTA }
  $ring = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Alternate)
  $ro = 70 * $s
  $ri = 38 * $s
  $ring.AddEllipse([float]($cx - $ro), [float]($cy - $ro), [float](2 * $ro), [float](2 * $ro))
  $ring.AddEllipse([float]($cx - $ri), [float]($cy - $ri), [float](2 * $ri), [float](2 * $ri))
  if ($size -lt 40) {
    $tile = RoundRect ([float]($cx - 90 * $s)) ([float]($cy - 90 * $s)) ([float](180 * $s)) ([float](180 * $s)) ([float](20 * $s))
    $g.FillPath((Br $tileC), $tile)
    $saved = Push-Clip $g $tile
    $g.FillPath((Br $patC), $ring)
    $saved2 = Push-Clip $g (RF $cx ($cy - 90 * $s) (90 * $s) (90 * $s))
    $g.FillPath((Br $accent), $ring)
    Pop-Clip $g $saved2
    Pop-Clip $g $saved
    return
  }
  $gap = 5 * $s
  $t = 87.5 * $s
  $bx = $cx - 90 * $s
  $by = $cy - 90 * $s
  $rad = 4 * $s
  $pos = @(@($bx, $by), @(($bx + $t + $gap), $by), @($bx, ($by + $t + $gap)), @(($bx + $t + $gap), ($by + $t + $gap)))
  $cr = 17 * $s
  $corners = @(@($bx, $by, 0), @(($bx + 2 * $t + $gap), $by, 90), @($bx, ($by + 2 * $t + $gap), 270), @(($bx + 2 * $t + $gap), ($by + 2 * $t + $gap), 180))
  for ($i = 0; $i -lt 4; $i++) {
    $tp = $pos[$i]
    $tile = RoundRect ([float]$tp[0]) ([float]$tp[1]) $t $t $rad
    $g.FillPath((Br $tileC), $tile)
    $saved = Push-Clip $g $tile
    $col = if ($i -eq 1) { $accent } else { $patC }
    $g.FillPath((Br $col), $ring)
    if ($size -ge 60) {
      $c = $corners[$i]
      $g.FillPie((Br $patC), [float]($c[0] - $cr), [float]($c[1] - $cr), [float](2 * $cr), [float](2 * $cr), [float]$c[2], [float]90)
    }
    Pop-Clip $g $saved
  }
}

# Repeats the azulejo unit over an area, clipped to a shape; accents cycle through the list
function Fill-Pattern($g, $clipShape, [float]$x, [float]$y, [float]$w, [float]$h, [float]$u, $accents, $grout) {
  $saved = Push-Clip $g $clipShape
  $g.FillRectangle((Br $grout), (RF $x $y $w $h))
  $step = 185 * $u / 200
  $k = 0
  for ($yy = $y + $step / 2; $yy -lt $y + $h + $step; $yy += $step) {
    for ($xx = $x + $step / 2; $xx -lt $x + $w + $step; $xx += $step) {
      Sym-Azulejo $g $xx $yy $u 'light' $accents[$k % $accents.Count]
      $k++
    }
  }
  Pop-Clip $g $saved
}

# ---------- Shared ----------
$WM = T 'Consult{o_}rio Aberto'

function Sym([string]$kind, $g, [float]$cx, [float]$cy, [float]$size, [string]$variant, $accent) {
  if ($kind -eq 'o') { Sym-O $g $cx $cy $size $variant $accent } else { Sym-Azulejo $g $cx $cy $size $variant $accent }
}

function Sym-Width([string]$kind, [float]$size) {
  if ($kind -eq 'o') { return (O-Ratio) * 0.82 * $size }
  return 0.9 * $size
}

# Symbol + wordmark, starting at x, centred on cy
function Lockup([string]$kind, $g, [float]$x, [float]$cy, [float]$symSize, [float]$wmSize, [string]$variant) {
  $sw = Sym-Width $kind $symSize
  Sym $kind $g ([float]($x + $sw / 2)) $cy $symSize $variant $LUZ
  $col = if ($variant -eq 'light') { $TINTA } else { $AREIA }
  $idx = if ($kind -eq 'o') { 7 } else { -1 }
  Draw-Wordmark $g $WM $F_SERIF $wmSize ([float]($x + $sw + $symSize * 0.24)) $cy $col $LUZ $idx
}

function Lockup-Width([string]$kind, [float]$symSize, [float]$wmSize) {
  return (Sym-Width $kind $symSize) + $symSize * 0.24 + (Text-Width $WM $F_SERIF $wmSize)
}

function Pill($g, [float]$x, [float]$y, [float]$w, [float]$h, $fill, [string]$label, $fam, [float]$size, $color) {
  Card $g $x $y $w $h ($h / 2) $fill $false
  $b = (TextPath $label $fam $size 0 0).GetBounds()
  $g.FillPath((Br $color), (TextPath $label $fam $size ([float]($x + ($w - $b.Width) / 2 - $b.X)) ([float]($y + ($h - $b.Height) / 2 - $b.Y))))
}

function Pill-Outline($g, [float]$x, [float]$y, [float]$w, [float]$h, [string]$label, $fam, [float]$size, $color) {
  $p = RoundRect $x $y $w $h ($h / 2)
  $pen = New-Object System.Drawing.Pen($color, [float]1.5)
  $g.DrawPath($pen, $p)
  $b = (TextPath $label $fam $size 0 0).GetBounds()
  $g.FillPath((Br $color), (TextPath $label $fam $size ([float]($x + ($w - $b.Width) / 2 - $b.X)) ([float]($y + ($h - $b.Height) / 2 - $b.Y))))
}
