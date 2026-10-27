param([string]$Root)
. (Join-Path $PSScriptRoot 'lib.ps1')

# Writes into the marca folder (the parent of this gerador folder); the fonts come from marca\letras
if (-not $Root) { $Root = Split-Path $PSScriptRoot -Parent }
$dirs = @('logotipo\png', 'logotipo\svg', 'icones', 'cores', 'aplicacoes')
foreach ($d in $dirs) { New-Item -ItemType Directory -Force -Path (Join-Path $Root $d) | Out-Null }
function Out-Path([string]$rel) { return Join-Path $Root $rel }

$INV = [Globalization.CultureInfo]::InvariantCulture
function Hex($c) { return ('#{0:X2}{1:X2}{2:X2}' -f $c.R, $c.G, $c.B) }

function New-G($bmp) {
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  return $g
}
function New-Bmp([int]$wd, [int]$ht) {
  $bmp = New-Object System.Drawing.Bitmap($wd, $ht, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  return $bmp
}
function Save-Png($bmp, [string]$rel) { $bmp.Save((Out-Path $rel), [System.Drawing.Imaging.ImageFormat]::Png) }

# ---------- Geometry as separate body / accent paths (used for PNG and SVG alike) ----------
function Split-Figures($path, [float]$yMax, [float]$xMin, [float]$xMax) {
  $body = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
  $acc = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
  $it = New-Object System.Drawing.Drawing2D.GraphicsPathIterator($path)
  $closed = $false
  while ($true) {
    $sub = New-Object System.Drawing.Drawing2D.GraphicsPath
    $n = $it.NextSubpath($sub, [ref]$closed)
    if ($n -le 0) { break }
    $b = $sub.GetBounds()
    $mid = $b.X + $b.Width / 2
    if ($b.Bottom -le $yMax -and $mid -ge $xMin -and $mid -le $xMax) { $acc.AddPath($sub, $false) } else { $body.AddPath($sub, $false) }
  }
  return @{ body = $body; accent = $acc }
}

function O-Paths([float]$cx, [float]$cy, [float]$size) {
  $inkH = 0.82 * $size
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
  return Split-Figures $p ([float]($ty + $bo.Y * $k + 0.5)) ([float]-1e9) ([float]1e9)
}

function Word-Paths([string]$text, [float]$size, [float]$inkLeft, [float]$inkCY, [int]$idx) {
  $b = (TextPath $text $F_SERIF $size 0 0).GetBounds()
  $ox = $inkLeft - $b.X
  $oy = $inkCY - ($b.Y + $b.Height / 2)
  $p = TextPath $text $F_SERIF $size $ox $oy
  $font = New-Object System.Drawing.Font($F_SERIF, $size, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $sf = SF
  $sf.SetMeasurableCharacterRanges([System.Drawing.CharacterRange[]]@((New-Object System.Drawing.CharacterRange($idx, 1))))
  $box = $MG.MeasureCharacterRanges($text, $font, (RF 0 0 20000 4000), $sf)[0].GetBounds($MG)
  $oTop = $oy + (TextPath 'o' $F_SERIF $size 0 0).GetBounds().Y
  return Split-Figures $p ([float]($oTop + 0.5)) ([float]($ox + $box.X - 1)) ([float]($ox + $box.X + $box.Width + 1))
}

function Merge($a, $b) {
  $body = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
  $acc = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
  $body.AddPath($a.body, $false); $body.AddPath($b.body, $false)
  if ($a.accent.PointCount -gt 0) { $acc.AddPath($a.accent, $false) }
  if ($b.accent.PointCount -gt 0) { $acc.AddPath($b.accent, $false) }
  return @{ body = $body; accent = $acc }
}

function Lockup-Paths([float]$x, [float]$cy, [float]$symSize, [float]$wmSize) {
  $sw = Sym-Width 'o' $symSize
  $sym = O-Paths ([float]($x + $sw / 2)) $cy $symSize
  $wm = Word-Paths $WM $wmSize ([float]($x + $sw + $symSize * 0.24)) $cy 7
  return Merge $sym $wm
}

function Bounds-Of($pp) {
  $b = $pp.body.GetBounds()
  if ($pp.accent.PointCount -gt 0) { $b = [System.Drawing.RectangleF]::Union($b, $pp.accent.GetBounds()) }
  return $b
}

function Fill-Paths($g, $pp, $bodyCol, $accCol) {
  $g.FillPath((Br $bodyCol), $pp.body)
  if ($pp.accent.PointCount -gt 0) { $g.FillPath((Br $accCol), $pp.accent) }
}

# Moves a pair of paths so their ink bounds sit at (pad, pad); returns the new canvas size
function Normalise($pp, [float]$pad) {
  $b = Bounds-Of $pp
  $m = New-Object System.Drawing.Drawing2D.Matrix
  $m.Translate([float]($pad - $b.X), [float]($pad - $b.Y))
  $pp.body.Transform($m)
  if ($pp.accent.PointCount -gt 0) { $pp.accent.Transform($m) }
  return @([int][Math]::Ceiling($b.Width + 2 * $pad), [int][Math]::Ceiling($b.Height + 2 * $pad))
}

# ---------- SVG ----------
function Num([float]$v) { return $v.ToString('0.##', $INV) }
function Path-D($path) {
  $pts = $path.PathPoints
  $types = $path.PathTypes
  $sb = New-Object System.Text.StringBuilder
  $i = 0
  while ($i -lt $pts.Length) {
    $t = $types[$i] -band 7
    if ($t -eq 3) {
      [void]$sb.Append('C' + (Num $pts[$i].X) + ' ' + (Num $pts[$i].Y) + ' ' + (Num $pts[$i + 1].X) + ' ' + (Num $pts[$i + 1].Y) + ' ' + (Num $pts[$i + 2].X) + ' ' + (Num $pts[$i + 2].Y))
      $last = $i + 2
      $i += 3
    } else {
      $cmd = if ($t -eq 0) { 'M' } else { 'L' }
      [void]$sb.Append($cmd + (Num $pts[$i].X) + ' ' + (Num $pts[$i].Y))
      $last = $i
      $i += 1
    }
    if (($types[$last] -band 0x80) -ne 0) { [void]$sb.Append('Z') }
  }
  return $sb.ToString()
}
function Write-Svg([string]$rel, $pp, [int]$wd, [int]$ht, $bodyCol, $accCol, [string]$title) {
  $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + $wd + ' ' + $ht + '" width="' + $wd + '" height="' + $ht + '" role="img" aria-label="' + $title + '">'
  $svg += '<path fill="' + (Hex $bodyCol) + '" d="' + (Path-D $pp.body) + '"/>'
  if ($pp.accent.PointCount -gt 0) { $svg += '<path fill="' + (Hex $accCol) + '" d="' + (Path-D $pp.accent) + '"/>' }
  $svg += '</svg>'
  [IO.File]::WriteAllText((Out-Path $rel), $svg, (New-Object System.Text.UTF8Encoding($false)))
}

# ---------- 1. Logos ----------
$CA = T 'Consult{o_}rio Aberto'

function Export-Symbol([string]$name, $bodyCol, $accCol) {
  $bmp = New-Bmp 1024 1024
  $g = New-G $bmp
  $g.Clear([System.Drawing.Color]::Transparent)
  Fill-Paths $g (O-Paths 512 512 1070) $bodyCol $accCol
  Save-Png $bmp ('logotipo\png\' + $name + '.png')
  $g.Dispose(); $bmp.Dispose()
}
Export-Symbol 'simbolo-claro' $TINTA $LUZ
Export-Symbol 'simbolo-escuro' $AREIA $LUZ
Export-Symbol 'simbolo-psicologia' $TINTA $PSI
Export-Symbol 'simbolo-nutricao' $TINTA $NUT
Export-Symbol 'simbolo-fisioterapia' $TINTA $FIS
Export-Symbol 'simbolo-terapia-da-fala' $TINTA $FAL

function Export-Lockup([string]$name, $pp, $bodyCol, $accCol, [string]$svgName) {
  $sz = Normalise $pp 48
  $bmp = New-Bmp $sz[0] $sz[1]
  $g = New-G $bmp
  $g.Clear([System.Drawing.Color]::Transparent)
  Fill-Paths $g $pp $bodyCol $accCol
  Save-Png $bmp ('logotipo\png\' + $name + '.png')
  $g.Dispose(); $bmp.Dispose()
  if ($svgName) { Write-Svg ('logotipo\svg\' + $svgName + '.svg') $pp $sz[0] $sz[1] $bodyCol $accCol $CA }
}
Export-Lockup 'logotipo-claro' (Lockup-Paths 0 0 300 150) $TINTA $LUZ 'logotipo-claro'
Export-Lockup 'logotipo-escuro' (Lockup-Paths 0 0 300 150) $AREIA $LUZ 'logotipo-escuro'
Export-Lockup 'nome-claro' (Word-Paths $WM 200 0 0 7) $TINTA $LUZ 'nome-claro'
Export-Lockup 'nome-escuro' (Word-Paths $WM 200 0 0 7) $AREIA $LUZ 'nome-escuro'

$pp = O-Paths 0 0 1070
$sz = Normalise $pp 40
Write-Svg 'logotipo\svg\simbolo-claro.svg' $pp $sz[0] $sz[1] $TINTA $LUZ $CA
$pp = O-Paths 0 0 1070
$sz = Normalise $pp 40
Write-Svg 'logotipo\svg\simbolo-escuro.svg' $pp $sz[0] $sz[1] $AREIA $LUZ $CA

# ---------- 2. Icons: navy tile, sand o, amber accent; drawn large and scaled down so small sizes stay crisp ----------
function Export-Icon([int]$px, [bool]$rounded, [float]$inkFrac, [string]$rel) {
  $ss = [Math]::Max(1, [Math]::Min(8, [int](2048 / $px)))
  $big = $px * $ss
  $bmp = New-Bmp $big $big
  $g = New-G $bmp
  $g.Clear([System.Drawing.Color]::Transparent)
  if ($rounded) { Card $g 0 0 $big $big ([float]($big * 0.225)) $TINTA $false } else { $g.Clear($TINTA) }
  Fill-Paths $g (O-Paths ([float]($big / 2)) ([float]($big / 2)) ([float]($big * $inkFrac / 0.82))) $AREIA $LUZ
  $out = New-Bmp $px $px
  $g2 = New-G $out
  $g2.Clear([System.Drawing.Color]::Transparent)
  $g2.DrawImage($bmp, 0, 0, $px, $px)
  $out.Save((Out-Path $rel), [System.Drawing.Imaging.ImageFormat]::Png)
  $g2.Dispose(); $out.Dispose(); $g.Dispose(); $bmp.Dispose()
}
Export-Icon 1024 $true 0.62 'icones\icone-app-1024.png'
Export-Icon 512 $false 0.5 'icones\icon-512.png'
Export-Icon 192 $false 0.5 'icones\icon-192.png'
Export-Icon 180 $false 0.56 'icones\apple-touch-icon.png'
Export-Icon 48 $true 0.72 'icones\favicon-48.png'
Export-Icon 32 $true 0.74 'icones\favicon-32.png'
Export-Icon 16 $true 0.78 'icones\favicon-16.png'

# favicon.ico with the 16, 32 and 48 PNGs inside
$icoSizes = @(16, 32, 48)
$imgs = @()
foreach ($s16 in $icoSizes) { $imgs += , ([IO.File]::ReadAllBytes((Out-Path ('icones\favicon-' + $s16 + '.png')))) }
$ms = New-Object System.IO.MemoryStream
$bw = New-Object System.IO.BinaryWriter($ms)
$bw.Write([UInt16]0); $bw.Write([UInt16]1); $bw.Write([UInt16]$imgs.Count)
$offset = 6 + 16 * $imgs.Count
for ($i = 0; $i -lt $imgs.Count; $i++) {
  $bw.Write([byte]$icoSizes[$i]); $bw.Write([byte]$icoSizes[$i]); $bw.Write([byte]0); $bw.Write([byte]0)
  $bw.Write([UInt16]1); $bw.Write([UInt16]32)
  $bw.Write([UInt32]$imgs[$i].Length); $bw.Write([UInt32]$offset)
  $offset += $imgs[$i].Length
}
foreach ($im in $imgs) { $bw.Write($im) }
$bw.Flush()
[IO.File]::WriteAllBytes((Out-Path 'icones\favicon.ico'), $ms.ToArray())

# ---------- 3. Palette image ----------
$bmp = New-Bmp 3200 1400
$g = New-G $bmp
$g.ScaleTransform(2, 2)
$g.Clear($AREIA)
Txt $g 'Cores' $F_SERIF 40 60 50 $TINTA
$sw = @(
  @{ N = 'Tinta'; C = $TINTA; U = (T 'Texto, t{i_}tulos, fundos escuros') },
  @{ N = 'Areia'; C = $AREIA; U = 'Fundo principal' },
  @{ N = 'Luz'; C = $LUZ; U = (T 'Bot{at}es e o acento do {o_}') },
  @{ N = 'Grafite'; C = $GRAFITE; U = (T 'Texto secund{a_}rio') },
  @{ N = 'Branco'; C = $BRANCO; U = (T 'Cart{o_}es') }
)
for ($i = 0; $i -lt $sw.Count; $i++) {
  $x = 60 + $i * 300
  Card $g $x 130 280 300 22 $BRANCO $true
  Card $g ([float]($x + 10)) 140 260 170 14 $sw[$i].C ($sw[$i].N -eq 'Branco' -or $sw[$i].N -eq 'Areia')
  Txt $g $sw[$i].N $F_INTER_SB 18 ([float]($x + 20)) 326 $TINTA
  $c = $sw[$i].C
  Txt $g ((Hex $c) + '  RGB ' + $c.R + ' ' + $c.G + ' ' + $c.B) $F_INTER 14 ([float]($x + 20)) 354 $GRAFITE
  Txt $g $sw[$i].U $F_INTER 14 ([float]($x + 20)) 378 $TINTA
}
Txt $g (T 'Cor de cada profiss{at}o (s{o_} no acento do {o_} e em destaques)') $F_SERIF_MED 26 60 470 $TINTA
$pf = @(
  @{ N = 'Psicologia'; C = $PSI }, @{ N = (T 'Nutri{c_}{at}o'); C = $NUT }, @{ N = 'Fisioterapia'; C = $FIS }, @{ N = 'Terapia da fala'; C = $FAL }
)
for ($i = 0; $i -lt $pf.Count; $i++) {
  $x = 60 + $i * 375
  Card $g $x 530 355 120 22 $BRANCO $true
  Card $g ([float]($x + 12)) 542 96 96 14 $pf[$i].C $false
  Txt $g $pf[$i].N $F_INTER_SB 18 ([float]($x + 124)) 562 $TINTA
  $c = $pf[$i].C
  Txt $g ((Hex $c) + '  RGB ' + $c.R + ' ' + $c.G + ' ' + $c.B) $F_INTER 14 ([float]($x + 124)) 592 $GRAFITE
}
Save-Png $bmp 'cores\paleta.png'
$g.Dispose(); $bmp.Dispose()

$css = @"
/* Consultorio Aberto: cores e letras */
/* Letras: <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;600&display=swap"> */
:root {
  --tinta: #1F2A44;
  --areia: #F7F2EA;
  --luz: #F2A65A;
  --grafite: #5E6270;
  --branco: #FFFFFF;
  --borda: #E8E0D2;

  --psicologia: #6E5BA8;
  --nutricao: #557229;
  --fisioterapia: #2C6E9E;
  --terapia-da-fala: #B2456E;

  --letra-titulos: 'Fraunces', Georgia, serif;
  --letra-texto: 'Inter', system-ui, sans-serif;
}
"@
[IO.File]::WriteAllText((Out-Path 'cores\cores.css'), $css, (New-Object System.Text.UTF8Encoding($false)))

# ---------- 5. Applications ----------
# Instagram post, 1080 x 1080
$bmp = New-Bmp 1080 1080
$g = New-G $bmp
$g.ScaleTransform(2, 2)
$g.Clear($TINTA)
Lockup 'o' $g 40 52 40 22 'dark'
Txt $g (T 'Acabaste o est{a_}gio?') $F_SERIF 40 40 130 $AREIA
Txt $g (T 'Abre o teu consult{o_}rio') $F_SERIF 40 40 180 $LUZ
Txt $g 'na internet.' $F_SERIF 40 40 230 $LUZ
TxtBox $g ((T 'Site profissional para psic{o_}logos,') + "`n" + 'pronto em 48 horas.') $F_INTER 17 40 304 440 60 $CREME_ESC
Pill $g 40 468 214 40 $LUZ 'consultorioaberto.pt' $F_INTER_SB 15 $TINTA
Sym-O $g 452 448 130 'dark' $LUZ
Save-Png $bmp 'aplicacoes\post-instagram.png'
$g.Dispose(); $bmp.Dispose()

# Business card, 85 x 55 mm at 300 dpi (1004 x 650)
$k = 1004 / 400
$bmp = New-Bmp 1004 650
$g = New-G $bmp
$g.ScaleTransform([float]$k, [float]$k)
$g.Clear($TINTA)
$lw = Lockup-Width 'o' 52 26
Lockup 'o' $g ([float]((400 - $lw) / 2)) 129.5 52 26 'dark'
Save-Png $bmp 'aplicacoes\cartao-frente.png'
$g.Dispose(); $bmp.Dispose()

$bmp = New-Bmp 1004 650
$g = New-G $bmp
$g.ScaleTransform([float]$k, [float]$k)
$g.Clear($BRANCO)
Txt $g 'O teu nome' $F_SERIF 26 32 36 $TINTA
Txt $g 'Fundador' $F_INTER 14 32 76 $GRAFITE
Txt $g 'ola@consultorioaberto.pt' $F_INTER 14 32 180 $TINTA
Txt $g 'consultorioaberto.pt' $F_INTER_SB 14 32 204 $TINTA
Sym-O $g 360 44 44 'light' $LUZ
Save-Png $bmp 'aplicacoes\cartao-verso.png'
$g.Dispose(); $bmp.Dispose()


Get-ChildItem -Recurse $Root | Where-Object { -not $_.PSIsContainer } | ForEach-Object { $_.FullName.Substring($Root.Length + 1) + '  (' + [Math]::Round($_.Length / 1KB, 1) + ' KB)' }
