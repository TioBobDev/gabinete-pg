# =====================================================================
#  Gabinete PG - move a instalacao completa (sistema, Apache, PHP, MySQL
#  e banco de dados) de C:\GabinetePG para D:\Projeto PGE\painel-procurador-geral
#  e religa os servicos no novo local.
# =====================================================================

$ErrorActionPreference = 'Stop'
$Origem  = 'C:\GabinetePG'
$Destino = 'D:\Projeto PGE\painel-procurador-geral'
$SvcApache = 'GabinetePG-Apache'
$SvcMysql  = 'GabinetePG-MySQL'

Start-Transcript -Path (Join-Path $PSScriptRoot 'mover-log.txt') -Force | Out-Null

function Etapa($t) { Write-Host ''; Write-Host "==> $t" -ForegroundColor Cyan }
function Falha($t) {
    Write-Host ''; Write-Host "[ERRO] $t" -ForegroundColor Red
    Stop-Transcript | Out-Null; Read-Host 'Pressione Enter para fechar'; exit 1
}
function Trocar($arquivo, $de, $para) {
    if (-not (Test-Path $arquivo)) { return }
    $t = [IO.File]::ReadAllText($arquivo)
    $n = $t.Replace($de, $para)
    if ($n -ne $t) { [IO.File]::WriteAllText($arquivo, $n); Write-Host "  ajustado: $arquivo" }
}

$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) { Falha 'Execute pelo arquivo MOVER-PROJETO.bat (ele pede permissao de administrador).' }
if (-not (Test-Path $Origem)) { Falha "Nao encontrei a instalacao em $Origem." }
if (-not (Test-Path 'D:\')) { Falha 'A unidade D: nao esta disponivel.' }
if ((Test-Path $Destino) -and (Get-ChildItem $Destino -Force | Select-Object -First 1)) {
    Falha "A pasta $Destino ja existe e nao esta vazia. Esvazie ou renomeie essa pasta e rode de novo."
}

Etapa '1/5 Desligando o Apache e o MySQL'
foreach ($s in $SvcApache, $SvcMysql) {
    if (Get-Service $s -ErrorAction SilentlyContinue) { Stop-Service $s -Force; Write-Host "  $s desligado" }
}
Start-Sleep -Seconds 3
& "$Origem\apache\bin\httpd.exe" -k uninstall -n $SvcApache
& "$Origem\mysql\bin\mysqld.exe" --remove $SvcMysql

Etapa "2/5 Movendo os arquivos para $Destino"
New-Item -ItemType Directory -Force -Path $Destino | Out-Null
robocopy $Origem $Destino /E /MOVE /R:2 /W:2 /NFL /NDL /NP | Out-Host
if ($LASTEXITCODE -ge 8) { Falha "O robocopy nao conseguiu mover todos os arquivos (codigo $LASTEXITCODE). Os arquivos que restaram estao em $Origem." }
if (Test-Path $Origem) { Remove-Item $Origem -Recurse -Force -ErrorAction SilentlyContinue }

Etapa '3/5 Ajustando os caminhos nas configuracoes'
$deBarra   = $Origem -replace '\\', '/'
$paraBarra = $Destino -replace '\\', '/'
$arquivos = @(
    "$Destino\apache\conf\httpd.conf",
    "$Destino\php\php.ini",
    "$Destino\mysql\my.ini",
    "$Destino\credenciais-mysql.txt"
)
foreach ($a in $arquivos) {
    Trocar $a $deBarra $paraBarra
    Trocar $a ($deBarra.ToLower()) $paraBarra
    Trocar $a $Origem $Destino
}

# PATH do sistema
$path = [Environment]::GetEnvironmentVariable('Path', 'Machine')
$novoPath = (($path -split ';') | Where-Object { $_ -and $_ -ne "$Origem\php" }) + "$Destino\php"
[Environment]::SetEnvironmentVariable('Path', ($novoPath -join ';'), 'Machine')
$env:Path = "$env:Path;$Destino\php"

# Atalho da area de trabalho
$desk = [Environment]::GetFolderPath('Desktop')
Trocar (Join-Path $desk 'Gabinete PG (servidor local).url') $Origem $Destino

# Instalador futuro passa a usar o novo local
Trocar (Join-Path $PSScriptRoot 'instalar-servidor.ps1') "`$Base     = '$Origem'" "`$Base     = '$Destino'"

Etapa '4/5 Religando o MySQL e o Apache no novo local'
& "$Destino\mysql\bin\mysqld.exe" --install $SvcMysql "--defaults-file=$Destino\mysql\my.ini"
Start-Service $SvcMysql
Start-Sleep -Seconds 4
& "$Destino\apache\bin\httpd.exe" -t
if ($LASTEXITCODE -ne 0) { Falha 'A configuracao do Apache tem erro (veja acima).' }
& "$Destino\apache\bin\httpd.exe" -k install -n $SvcApache
Start-Service $SvcApache
Start-Sleep -Seconds 3

Etapa '5/5 Conferindo o sistema'
Push-Location "$Destino\app"
& "$Destino\php\php.exe" artisan optimize:clear | Out-Null
& "$Destino\php\php.exe" artisan config:cache | Out-Null  # Apache no Windows: .env lido em cache evita perder a configuração com várias requisições
& "$Destino\php\php.exe" artisan migrate:status | Select-Object -First 4 | Out-Host
Pop-Location
$url = 'http://localhost'
$conf = Get-Content "$Destino\apache\conf\httpd.conf" -Raw
$m = [regex]::Match($conf, '(?m)^Listen (\d+)')
if ($m.Success -and $m.Groups[1].Value -ne '80') { $url = "http://localhost:$($m.Groups[1].Value)" }
try {
    $r = Invoke-WebRequest -Uri "$url/login" -UseBasicParsing -TimeoutSec 20
    Write-Host "  resposta do sistema: HTTP $($r.StatusCode)"
} catch {
    Falha "Os servicos ligaram, mas $url/login nao respondeu: $($_.Exception.Message)"
}

Write-Host ''
Write-Host '============================================================' -ForegroundColor Green
Write-Host "  Pronto. Tudo agora esta em $Destino" -ForegroundColor Green
Write-Host "  O sistema continua em $url" -ForegroundColor Green
Write-Host '============================================================' -ForegroundColor Green
Stop-Transcript | Out-Null
Read-Host 'Pressione Enter para fechar'
