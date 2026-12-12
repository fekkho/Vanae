# Junta os sprites desenhados à mão no jogo.
# Para cada pasta em "VANAE GAME\<personagem>\" que tenha idle.png (e opcionalmente walk.gif),
# gera um sprite sheet e grava tudo embutido em js\sprites.js (funciona abrindo o index.html direto).
#
# Uso: powershell -ExecutionPolicy Bypass -File gerar-sprites.ps1
# Nomes de pasta aceitos: anao, barbaro, paladina, pirata, templario (ou qualquer NPC: kreve, maria...)
Add-Type -AssemblyName System.Drawing
$jogo = Split-Path -Parent $MyInvocation.MyCommand.Path
$raiz = Split-Path -Parent $jogo

function Get-Pes($bmp, $x0, $w) {
  # última linha com pixel visível = onde ficam os pés
  for ($y = $bmp.Height - 1; $y -ge 0; $y--) { for ($x = $x0; $x -lt $x0 + $w; $x++) { if ($bmp.GetPixel($x, $y).A -gt 20) { return $y } } }
  return $bmp.Height - 1
}
function Get-Topo($bmp, $w) {
  for ($y = 0; $y -lt $bmp.Height; $y++) { for ($x = 0; $x -lt $w; $x++) { if ($bmp.GetPixel($x, $y).A -gt 20) { return $y } } }
  return 0
}
function ConvertTo-DataUri($bmp) {
  $ms = New-Object IO.MemoryStream
  $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
  'data:image/png;base64,' + [Convert]::ToBase64String($ms.ToArray())
}

$entradas = @()
Get-ChildItem $raiz -Directory | Where-Object { $_.Name -ne 'jogo' -and (Test-Path (Join-Path $_.FullName 'idle.png')) } | ForEach-Object {
  $nome = $_.Name.ToLower()
  $idle = New-Object System.Drawing.Bitmap (Join-Path $_.FullName 'idle.png')
  $w = $idle.Width; $h = $idle.Height
  $pes = Get-Pes $idle 0 $w
  $altura = $pes - (Get-Topo $idle $w) + 1
  $idleUri = ConvertTo-DataUri $idle
  $walkUri = $null; $frames = 0; $fps = 10
  $gif = Join-Path $_.FullName 'walk.gif'
  if (Test-Path $gif) {
    $g = [System.Drawing.Image]::FromFile($gif)
    $dim = New-Object System.Drawing.Imaging.FrameDimension($g.FrameDimensionsList[0])
    $frames = $g.GetFrameCount($dim)
    try { $d = [BitConverter]::ToInt32($g.GetPropertyItem(0x5100).Value, 0); if ($d -gt 0) { $fps = [Math]::Round(100 / $d) } } catch {}
    $sheet = New-Object System.Drawing.Bitmap ($g.Width * $frames), $g.Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $gr = [System.Drawing.Graphics]::FromImage($sheet)
    $gr.InterpolationMode = 'NearestNeighbor'
    for ($k = 0; $k -lt $frames; $k++) { $g.SelectActiveFrame($dim, $k) | Out-Null; $gr.DrawImage($g, $g.Width * $k, 0, $g.Width, $g.Height) }
    $gr.Dispose()
    $walkUri = ConvertTo-DataUri $sheet
    $sheet.Dispose(); $g.Dispose()
  }
  $idle.Dispose()
  $walkJs = if ($walkUri) { "'$walkUri'" } else { 'null' }
  $entradas += "  $nome`: { w: $w, h: $h, pes: $pes, altura: $altura, frames: $frames, fps: $fps, idle: '$idleUri', walk: $walkJs }"
  Write-Host "ok: $nome  ($w x $h, pes=$pes, altura=$altura, frames=$frames, fps=$fps)"
}

$js = "// GERADO por gerar-sprites.ps1 — não edite à mão.`nwindow.VA = window.VA || {};`nVA.SPRITES_EXTERNOS = {`n" + ($entradas -join ",`n") + "`n};`n"
[IO.File]::WriteAllText((Join-Path $jogo 'js\sprites.js'), $js, (New-Object Text.UTF8Encoding $false))
Write-Host "js\sprites.js atualizado com $($entradas.Count) personagem(ns)."
