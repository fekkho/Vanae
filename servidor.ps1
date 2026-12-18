# Servidor local para testar a Lagoa com login (o Discord não volta para um arquivo aberto direto).
# Uso: powershell -ExecutionPolicy Bypass -File servidor.ps1   e abra http://localhost:5510
param([int]$Porta = 5510)
$raiz = (Split-Path -Parent $MyInvocation.MyCommand.Path).TrimEnd('\') + '\'
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Porta/")
$l.Start()
Write-Host "Lagoa rodando em http://localhost:$Porta/"
$tipos = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.webp' = 'image/webp'; '.svg' = 'image/svg+xml'; '.json' = 'application/json'; '.sql' = 'text/plain; charset=utf-8' }
while ($l.IsListening) {
  $ctx = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($p -eq '') { $p = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $raiz $p))
    if ($f.StartsWith($raiz) -and (Test-Path -LiteralPath $f -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($f)
      $t = $tipos[[IO.Path]::GetExtension($f).ToLower()]
      $ctx.Response.ContentType = if ($t) { $t } else { 'application/octet-stream' }
      $ctx.Response.Headers.Add('Cache-Control', 'no-store')
      $ctx.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $ctx.Response.StatusCode = 404 }
  } catch { } finally { $ctx.Response.Close() }
}
