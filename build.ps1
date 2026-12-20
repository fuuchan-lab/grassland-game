# index.html を生成する: 土台に patch10.js 以降を番号順に当てる
Set-Location $PSScriptRoot
Copy-Item index_before_v1_6.html index.html -Force
$patches = Get-ChildItem patch*.js | Where-Object { $_.BaseName -match '^patch(\d+)$' -and [int]$Matches[1] -ge 10 } | Sort-Object { [int]($_.BaseName -replace 'patch','') }
foreach($p in $patches){ node $p.Name index.html | Out-Null; if($LASTEXITCODE -ne 0){ Write-Error "失敗: $($p.Name)"; exit 1 } }
"完了: $($patches.Count) 個の patch を適用 -> index.html"
node make_testworld.js
if($LASTEXITCODE -ne 0){ Write-Error '失敗: make_testworld.js'; exit 1 }
