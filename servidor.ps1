# Servidor local simples para testar o VANAE (opcional: da para abrir o index.html direto).
# Atende varios arquivos ao mesmo tempo: uma musica tocando nao segura o resto do jogo.
param([int]$Porta = 8137)
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Porta/")
$l.Start()
Write-Host "VANAE rodando em http://localhost:$Porta/"

$atender = {
  param($ctx, $raiz)
  $tipos = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.png' = 'image/png'; '.jpeg' = 'image/jpeg'; '.jpg' = 'image/jpeg'; '.mp3' = 'audio/mpeg'; '.json' = 'application/json'; '.ttf' = 'font/ttf'; '.woff2' = 'font/woff2' }
  $q = $ctx.Request; $r = $ctx.Response; $fs = $null
  try {
    $p = [Uri]::UnescapeDataString($q.Url.AbsolutePath.TrimStart('/'))
    if ($p -eq '') { $p = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $raiz $p))
    if ($f.StartsWith($raiz + '\') -and [IO.File]::Exists($f)) {
      $ext = [IO.Path]::GetExtension($f).ToLower()
      $r.ContentType = if ($tipos[$ext]) { $tipos[$ext] } else { 'application/octet-stream' }
      # o codigo nunca fica guardado (para ver mudancas na hora); musica e biblioteca, so por uma hora
      $guarda = if ($ext -eq '.mp3' -or $p -like 'lib/*') { 'max-age=3600' } else { 'no-store' }
      $r.Headers.Add('Cache-Control', $guarda)
      $r.Headers.Add('Accept-Ranges', 'bytes')
      $fs = [IO.File]::Open($f, 'Open', 'Read', 'ReadWrite')
      $ini = [long]0; $fim = [long]($fs.Length - 1)
      # o navegador pede musica em pedacos
      if ($q.Headers['Range'] -match '^bytes=(\d+)-(\d*)$' -and [long]$Matches[1] -lt $fs.Length) {
        $ini = [long]$Matches[1]
        if ($Matches[2]) { $fim = [Math]::Min($fim, [long]$Matches[2]) }
        $r.StatusCode = 206
        $r.Headers.Add('Content-Range', "bytes $ini-$fim/$($fs.Length)")
      }
      $falta = $fim - $ini + 1
      $r.ContentLength64 = $falta
      if ($q.HttpMethod -ne 'HEAD') {
        [void]$fs.Seek($ini, 'Begin')
        $b = New-Object byte[] 65536
        while ($falta -gt 0) {
          $n = $fs.Read($b, 0, [int][Math]::Min($b.Length, $falta))
          if ($n -le 0) { break }
          $r.OutputStream.Write($b, 0, $n); $falta -= $n
        }
      }
    } else { $r.StatusCode = 404 }
  } catch { } finally { if ($fs) { $fs.Close() }; try { $r.Close() } catch { try { $r.Abort() } catch { } } }
}

$fila = [RunspaceFactory]::CreateRunspacePool(4, 32)
$fila.Open()
$abertos = New-Object System.Collections.ArrayList
while ($l.IsListening) {
  $ctx = $l.GetContext()
  $ps = [PowerShell]::Create()
  $ps.RunspacePool = $fila
  [void]$ps.AddScript($atender).AddArgument($ctx).AddArgument($raiz)
  [void]$abertos.Add(@{ ps = $ps; h = $ps.BeginInvoke() })
  # limpa os pedidos que ja terminaram
  if ($abertos.Count -gt 40) { foreach ($x in @($abertos | Where-Object { $_.h.IsCompleted })) { $x.ps.Dispose(); $abertos.Remove($x) } }
}
