# Junta no jogo os sprites exportados do PixelLab.
# Para cada pasta "VANAE GAME\<personagem>\" (ex.: templario), lê os .zip exportados
# (ou as pastas já extraídas, com metadata.json) e grava tudo embutido em js\sprites.js,
# para funcionar abrindo o index.html direto e no GitHub Pages.
#
# Uso: powershell -ExecutionPolicy Bypass -File gerar-sprites.ps1
#
# Poses reconhecidas pelo nome do estado no PixelLab:
#   idle / parado       -> parado (obrigatório)
#   walk / walking      -> andar
#   jump / jumping      -> pulo
#   attack / ataque     -> ataque
# Cada pose usa as 4 direções (south, west, east, north).
# Pastas que começam com "_" são ignoradas (ex.: _templario = desativado).
Add-Type -AssemblyName System.IO.Compression.FileSystem
$jogo = Split-Path -Parent $MyInvocation.MyCommand.Path
$raiz = Split-Path -Parent $jogo
$DIRS = 'south', 'west', 'east', 'north'

function Get-Pose([string]$nome) {
  $n = $nome.ToLower()
  if ($n -match 'idle|parado|stand') { return 'parado' }
  if ($n -match 'walk|andar|run') { return 'andar' }
  if ($n -match 'jump|pulo|pular') { return 'pulo' }
  if ($n -match 'attack|ataque|slash|golpe') { return 'ataque' }
  return $null
}
function ConvertTo-Uri([byte[]]$bytes) { 'data:image/png;base64,' + [Convert]::ToBase64String($bytes) }

# Folha do gerador LPC (Universal LPC Spritesheet Generator): quadros de 64x64.
# Só as linhas usadas pelo jogo são guardadas: andar (8-11), golpe (12-15), pulo (26-29),
# sentar/agachar (30-33) e "ferido" (20, o último quadro é a pose deitada).
Add-Type -AssemblyName System.Drawing
function Get-LpcRecorte([string]$arquivo) {
  $src = [Drawing.Bitmap]::FromFile($arquivo)
  try {
    if ($src.Width -lt 576 -or $src.Height -lt 2176 -or ($src.Width % 64) -or ($src.Height % 64)) { return $null }
    $linhas = @(8..15) + @(26..29) + @(30..33) + @(20)
    $dst = New-Object Drawing.Bitmap 576, ($linhas.Count * 64), ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [Drawing.Graphics]::FromImage($dst)
    $g.InterpolationMode = 'NearestNeighbor'; $g.PixelOffsetMode = 'Half'; $g.CompositingMode = 'SourceCopy'
    for ($i = 0; $i -lt $linhas.Count; $i++) {
      $g.DrawImage($src, (New-Object Drawing.Rectangle 0, ($i * 64), 576, 64), (New-Object Drawing.Rectangle 0, ($linhas[$i] * 64), 576, 64), [Drawing.GraphicsUnit]::Pixel)
    }
    $g.Dispose()
    $ms = New-Object IO.MemoryStream
    $dst.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $dst.Dispose()
    return ConvertTo-Uri $ms.ToArray()
  } finally { $src.Dispose() }
}

$entradas = @()
$creditos = @()
Get-ChildItem $raiz -Directory | Where-Object { $_.Name -ne 'jogo' -and $_.Name -notlike '_*' } | ForEach-Object {
  $pasta = $_
  $poses = @{}

  # 0) folha do gerador LPC (.png) — tem prioridade sobre os .zip do PixelLab
  $lpc = $null
  Get-ChildItem $pasta.FullName -Filter *.png | Sort-Object LastWriteTime -Descending | ForEach-Object { if (-not $lpc) { $lpc = Get-LpcRecorte $_.FullName } }
  if ($lpc) {
    $nomeLpc = $pasta.Name.ToLower()
    $script:entradas += "  $nomeLpc`: {`n    lpc: '$lpc'`n  }"
    Get-ChildItem $pasta.FullName -Filter *.txt | ForEach-Object { $script:creditos += "===== $nomeLpc =====`r`n" + (Get-Content -Raw -Encoding UTF8 $_.FullName) }
    Write-Host "ok: $nomeLpc  (folha LPC)"
    return
  }

  # 1) arquivos .zip exportados do PixelLab
  Get-ChildItem $pasta.FullName -Filter *.zip | ForEach-Object {
    $zip = [IO.Compression.ZipFile]::OpenRead($_.FullName)
    try {
      $meta = $zip.Entries | Where-Object { $_.FullName -match '(^|/)metadata\.json$' } | Select-Object -First 1
      if (-not $meta) { return }
      $sr = New-Object IO.StreamReader($meta.Open()); $json = $sr.ReadToEnd() | ConvertFrom-Json; $sr.Close()
      $pre = $meta.FullName.Substring(0, $meta.FullName.Length - 'metadata.json'.Length)
      foreach ($st in $json.states) {
        $pose = Get-Pose $st.character.name
        if (-not $pose) { $pose = Get-Pose $st.folder }
        if (-not $pose) { Write-Host "  ignorado: estado '$($st.character.name)' em $($_.Name)"; continue }
        $rot = @{}
        foreach ($d in $DIRS) {
          $caminho = $st.frames.rotations.$d
          if (-not $caminho) { continue }
          $ent = $zip.GetEntry($pre + $caminho)
          if (-not $ent) { continue }
          $ms = New-Object IO.MemoryStream; $s = $ent.Open(); $s.CopyTo($ms); $s.Close()
          $rot[$d] = ConvertTo-Uri $ms.ToArray()
        }
        if ($rot.Count) { $poses[$pose] = $rot }
      }
    } finally { $zip.Dispose() }
  }

  # 2) pastas já extraídas (metadata.json solto)
  Get-ChildItem $pasta.FullName -Recurse -Filter metadata.json | ForEach-Object {
    $dirMeta = $_.DirectoryName
    $json = Get-Content -Raw -Encoding UTF8 $_.FullName | ConvertFrom-Json
    foreach ($st in $json.states) {
      $pose = Get-Pose $st.character.name
      if (-not $pose) { $pose = Get-Pose $st.folder }
      if (-not $pose -or $poses.ContainsKey($pose)) { continue }
      $rot = @{}
      foreach ($d in $DIRS) {
        $caminho = $st.frames.rotations.$d
        if ($caminho -and (Test-Path (Join-Path $dirMeta $caminho))) { $rot[$d] = ConvertTo-Uri ([IO.File]::ReadAllBytes((Join-Path $dirMeta $caminho))) }
      }
      if ($rot.Count) { $poses[$pose] = $rot }
    }
  }

  if (-not $poses.ContainsKey('parado')) { return }
  $nome = $pasta.Name.ToLower()
  $partes = foreach ($p in $poses.Keys) {
    $dirsJs = foreach ($d in $poses[$p].Keys) { "      $d`: '$($poses[$p][$d])'" }
    "    $p`: {`n" + ($dirsJs -join ",`n") + "`n    }"
  }
  $entradas += "  $nome`: {`n" + ($partes -join ",`n") + "`n  }"
  Write-Host "ok: $nome  (poses: $(($poses.Keys | Sort-Object) -join ', '))"
}

$js = "// GERADO por gerar-sprites.ps1 — não edite à mão.`nwindow.VA = window.VA || {};`nVA.SPRITES_EXTERNOS = {`n" + ($entradas -join ",`n") + "`n};`n"
[IO.File]::WriteAllText((Join-Path $jogo 'js\sprites.js'), $js, (New-Object Text.UTF8Encoding $false))
Write-Host "js\sprites.js atualizado com $($entradas.Count) personagem(ns)."
# créditos avulsos na raiz (ex.: creditos-npcs.txt)
Get-ChildItem $raiz -Filter 'creditos*.txt' | ForEach-Object { $creditos += "===== $($_.BaseName) =====`r`n" + (Get-Content -Raw -Encoding UTF8 $_.FullName) }
if ($creditos.Count) {
  $cab = "Sprites dos heróis feitos no Universal LPC Spritesheet Generator.`r`nLicenças: CC-BY-SA 3.0 / GPL 3.0 / OGA-BY 3.0. Autores de cada peça abaixo.`r`n`r`n"
  [IO.File]::WriteAllText((Join-Path $jogo 'CREDITOS-SPRITES.txt'), $cab + ($creditos -join "`r`n`r`n"), (New-Object Text.UTF8Encoding $true))
  Write-Host "CREDITOS-SPRITES.txt atualizado."
}
