# =====================================================================
#  Gabinete PG - instalacao do servidor (Apache + PHP + MySQL), sem
#  pacotes intermediarios. Tudo fica em C:\GabinetePG.
#
#  Baixa somente dos sites oficiais:
#    - Visual C++ Redistributable (Microsoft)  aka.ms/vc14/vc_redist.x64.exe
#    - Apache 2.4 Win64 (Apache Lounge)        www.apachelounge.com
#    - PHP 8.4 Thread Safe x64 (php.net)       windows.php.net
#    - MySQL Community Server 8.4 LTS (Oracle) dev.mysql.com
#
#  Pode ser executado de novo para atualizar o sistema: os dados e a
#  configuracao sao mantidos.
# =====================================================================

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Origem   = $PSScriptRoot
$Base     = 'C:\GabinetePG'
$Downl    = Join-Path $Base 'downloads'
$ApacheD  = Join-Path $Base 'apache'
$PhpD     = Join-Path $Base 'php'
$MysqlD   = Join-Path $Base 'mysql'
$DadosD   = Join-Path $Base 'mysql-dados'
$AppD     = Join-Path $Base 'app'
$Credenc  = Join-Path $Base 'credenciais-mysql.txt'
$PacoteApp = Join-Path $Origem 'gabinete-pg-laravel.zip'
$SvcApache = 'GabinetePG-Apache'
$SvcMysql  = 'GabinetePG-MySQL'
$UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'

Start-Transcript -Path (Join-Path $Origem 'instalacao-log.txt') -Force | Out-Null

function Etapa($texto) { Write-Host ''; Write-Host "==> $texto" -ForegroundColor Cyan }
function Falha($texto) {
    Write-Host ''
    Write-Host "[ERRO] $texto" -ForegroundColor Red
    Stop-Transcript | Out-Null
    Read-Host 'Pressione Enter para fechar'
    exit 1
}
function Baixar($url, $destino) {
    if (Test-Path $destino) { Write-Host "  ja baixado: $(Split-Path $destino -Leaf)"; return }
    Write-Host "  baixando $url"
    Invoke-WebRequest -Uri $url -OutFile "$destino.parcial" -UserAgent $UA -UseBasicParsing
    Move-Item "$destino.parcial" $destino -Force
}
function Extrair($zip, $destino) {
    $tmp = Join-Path $Base ('tmp-' + [guid]::NewGuid().ToString('N'))
    Expand-Archive -LiteralPath $zip -DestinationPath $tmp -Force
    $itens = Get-ChildItem $tmp
    $raiz = if ($itens.Count -eq 1 -and $itens[0].PSIsContainer) { $itens[0].FullName } else { $tmp }
    if (Test-Path $destino) { Remove-Item $destino -Recurse -Force }
    Move-Item $raiz $destino
    if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
}
function PortaLivre($porta) {
    return -not (Get-NetTCPConnection -LocalPort $porta -State Listen -ErrorAction SilentlyContinue)
}
function NovaSenha($tamanho) {
    $a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    $b = New-Object byte[] $tamanho
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
    return -join ($b | ForEach-Object { $a[$_ % $a.Length] })
}
function DefinirEnv($arquivo, $chave, $valor) {
    $linhas = Get-Content $arquivo
    $achou = $false
    $linhas = $linhas | ForEach-Object {
        if ($_ -match "^#?\s*$chave=") { $achou = $true; "$chave=$valor" } else { $_ }
    }
    if (-not $achou) { $linhas += "$chave=$valor" }
    Set-Content -Path $arquivo -Value $linhas -Encoding ASCII
}

# ---------------------------------------------------------------- checagens
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) { Falha 'Execute pelo arquivo INSTALAR-SERVIDOR.bat (ele pede permissao de administrador).' }
if (-not (Test-Path $PacoteApp)) { Falha "Nao encontrei $PacoteApp" }
New-Item -ItemType Directory -Force -Path $Base, $Downl | Out-Null

# ---------------------------------------------------------------- 1. VC++
Etapa '1/8 Microsoft Visual C++ Redistributable (necessario para Apache e PHP)'
$vc = Join-Path $Downl 'vc_redist.x64.exe'
Baixar 'https://aka.ms/vc14/vc_redist.x64.exe' $vc
$p = Start-Process $vc -ArgumentList '/install', '/quiet', '/norestart' -Wait -PassThru
if (@(0, 1638, 3010) -notcontains $p.ExitCode) { Falha "Visual C++ retornou o codigo $($p.ExitCode)" }
Write-Host "  ok (codigo $($p.ExitCode))"

# ---------------------------------------------------------------- 2. PHP
Etapa '2/8 PHP 8.4 (Thread Safe, x64) de windows.php.net'
$phpZip = $null
try {
    $rel = Invoke-RestMethod -Uri 'https://windows.php.net/downloads/releases/releases.json' -UserAgent $UA
    $build = $rel.'8.4'.PSObject.Properties | Where-Object { $_.Name -match '^ts-vs\d+-x64$' } | Select-Object -First 1
    $phpZip = $build.Value.zip.path
    Write-Host "  versao encontrada: $($rel.'8.4'.version)"
} catch {
    Write-Host '  releases.json indisponivel, procurando na pagina de downloads'
    $html = (Invoke-WebRequest -Uri 'https://windows.php.net/download/' -UserAgent $UA -UseBasicParsing).Content
    $m = [regex]::Matches($html, 'php-8\.4\.\d+-Win32-vs\d+-x64\.zip') | ForEach-Object { $_.Value } | Sort-Object -Unique | Select-Object -Last 1
    $phpZip = $m
}
if (-not $phpZip) { Falha 'Nao encontrei o pacote do PHP 8.4 no php.net.' }
$phpArq = Join-Path $Downl $phpZip
Baixar "https://windows.php.net/downloads/releases/$phpZip" $phpArq
$phpIniAntigo = $null
if (Test-Path (Join-Path $PhpD 'php.ini')) { $phpIniAntigo = Get-Content (Join-Path $PhpD 'php.ini') -Raw }
if (Get-Service $SvcApache -ErrorAction SilentlyContinue) { Stop-Service $SvcApache -Force -ErrorAction SilentlyContinue }
Extrair $phpArq $PhpD
if (-not (Test-Path (Join-Path $PhpD 'php8apache2_4.dll'))) { Falha 'O PHP baixado nao tem o modulo do Apache (php8apache2_4.dll).' }

$ini = Get-Content (Join-Path $PhpD 'php.ini-production') -Raw
$ini = $ini -replace ';\s*extension_dir = "ext"', 'extension_dir = "ext"'
foreach ($ext in 'curl', 'fileinfo', 'mbstring', 'openssl', 'pdo_mysql', 'mysqli', 'sodium', 'zip') {
    $ini = $ini -replace ";extension=$ext\b", "extension=$ext"
}
$ini = $ini -replace ';date.timezone =', 'date.timezone = America/Cuiaba'
$ini = $ini -replace 'upload_max_filesize = 2M', 'upload_max_filesize = 20M'
$ini = $ini -replace 'post_max_size = 8M', 'post_max_size = 25M'
Set-Content -Path (Join-Path $PhpD 'php.ini') -Value $ini -Encoding ASCII

# PHP no PATH do sistema (o Apache precisa achar as DLLs do PHP)
$path = [Environment]::GetEnvironmentVariable('Path', 'Machine')
if (($path -split ';') -notcontains $PhpD) {
    [Environment]::SetEnvironmentVariable('Path', "$path;$PhpD", 'Machine')
}
$env:Path = "$env:Path;$PhpD"
$php = Join-Path $PhpD 'php.exe'
& $php -v
& $php -r "exit(extension_loaded('pdo_mysql') && extension_loaded('mbstring') && extension_loaded('openssl') ? 0 : 1);"
if ($LASTEXITCODE -ne 0) { Falha 'O PHP nao carregou as extensoes necessarias (pdo_mysql, mbstring, openssl).' }

# ---------------------------------------------------------------- 3. Apache
Etapa '3/8 Apache 2.4 (Win64) do Apache Lounge'
$apZip = $null
try {
    $html = (Invoke-WebRequest -Uri 'https://www.apachelounge.com/download/' -UserAgent $UA -UseBasicParsing).Content
    $apZip = [regex]::Matches($html, '/download/VS\d+/binaries/httpd-2\.4\.\d+-\d+-[Ww]in64-VS\d+\.zip') | ForEach-Object { $_.Value } | Select-Object -First 1
} catch { }
if (-not $apZip) { $apZip = '/download/VS18/binaries/httpd-2.4.72-261209-Win64-VS18.zip' }
$apArq = Join-Path $Downl (Split-Path $apZip -Leaf)
Baixar ("https://www.apachelounge.com" + $apZip) $apArq

$apacheJaInstalado = [bool](Get-Service $SvcApache -ErrorAction SilentlyContinue)
Extrair $apArq $ApacheD

$porta = 80
if (-not (PortaLivre 80)) { $porta = 8080 }
if (-not (PortaLivre $porta)) { Falha "As portas 80 e 8080 ja estao em uso por outro programa." }
$url = if ($porta -eq 80) { 'http://localhost' } else { "http://localhost:$porta" }

$conf = Join-Path $ApacheD 'conf\httpd.conf'
$c = Get-Content $conf -Raw
$apacheBarra = $ApacheD -replace '\\', '/'
$appPublic = (Join-Path $AppD 'public') -replace '\\', '/'
$phpBarra = $PhpD -replace '\\', '/'
$c = $c -replace 'Define SRVROOT "[^"]*"', "Define SRVROOT `"$apacheBarra`""
$c = $c -replace '(?m)^Listen \d+', "Listen $porta"
$c = $c -replace '(?m)^#\s*ServerName .*$', "ServerName localhost:$porta"
$c = $c -replace '(?m)^#\s*(LoadModule rewrite_module)', '$1'
$c = $c -replace 'DocumentRoot "\$\{SRVROOT\}/htdocs"', "DocumentRoot `"$appPublic`""
$c = [regex]::Replace($c, '(?s)<Directory "\$\{SRVROOT\}/htdocs">.*?</Directory>', "<Directory `"$appPublic`">`r`n    Options FollowSymLinks`r`n    AllowOverride All`r`n    Require all granted`r`n</Directory>")
$c = $c -replace 'DirectoryIndex index\.html', 'DirectoryIndex index.php index.html'
$c += @"

# --- Gabinete PG: PHP como modulo do Apache ---
LoadFile "$phpBarra/php8ts.dll"
LoadModule php_module "$phpBarra/php8apache2_4.dll"
PHPIniDir "$phpBarra"
<FilesMatch "\.php$">
    SetHandler application/x-httpd-php
</FilesMatch>
"@
Set-Content -Path $conf -Value $c -Encoding ASCII
$httpd = Join-Path $ApacheD 'bin\httpd.exe'
& $httpd -t
if ($LASTEXITCODE -ne 0) { Falha 'A configuracao do Apache tem erro (veja acima).' }

# ---------------------------------------------------------------- 4. MySQL
Etapa '4/8 MySQL Community Server 8.4 LTS (Oracle)'
$mysqlJaInstalado = [bool](Get-Service $SvcMysql -ErrorAction SilentlyContinue)
$mysqlExe = Join-Path $MysqlD 'bin\mysql.exe'
$portaDb = 3306
if (-not $mysqlJaInstalado) {
    $myVer = '8.4.11'
    try {
        $html = (Invoke-WebRequest -Uri 'https://dev.mysql.com/downloads/mysql/8.4.html' -UserAgent $UA -UseBasicParsing).Content
        $v = [regex]::Match($html, 'mysql-(8\.4\.\d+)-winx64\.zip').Groups[1].Value
        if ($v) { $myVer = $v }
    } catch { }
    Write-Host "  versao: $myVer"
    $myArq = Join-Path $Downl "mysql-$myVer-winx64.zip"
    try {
        Baixar "https://dev.mysql.com/get/Downloads/MySQL-8.4/mysql-$myVer-winx64.zip" $myArq
    } catch {
        Baixar "https://cdn.mysql.com/archives/mysql-8.4/mysql-$myVer-winx64.zip" $myArq
    }
    Extrair $myArq $MysqlD

    if (-not (PortaLivre 3306)) { $portaDb = 3307 }
    $myIni = Join-Path $MysqlD 'my.ini'
    @"
[mysqld]
basedir=$($MysqlD -replace '\\','/')
datadir=$($DadosD -replace '\\','/')
port=$portaDb
bind-address=127.0.0.1
character-set-server=utf8mb4
collation-server=utf8mb4_unicode_ci

[client]
port=$portaDb
"@ | Set-Content -Path $myIni -Encoding ASCII

    $mysqld = Join-Path $MysqlD 'bin\mysqld.exe'
    if (-not (Test-Path $DadosD)) {
        & $mysqld "--defaults-file=$myIni" --initialize-insecure --console
        if ($LASTEXITCODE -ne 0) { Falha 'Falha ao inicializar o MySQL.' }
    }
    & $mysqld --install $SvcMysql "--defaults-file=$myIni"
    Start-Service $SvcMysql
    Start-Sleep -Seconds 5

    $senhaRoot = NovaSenha 20
    $senhaApp = NovaSenha 20
    $sql = "ALTER USER 'root'@'localhost' IDENTIFIED BY '$senhaRoot'; CREATE DATABASE IF NOT EXISTS gabinete_pg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS 'gabinete'@'localhost' IDENTIFIED BY '$senhaApp'; GRANT ALL PRIVILEGES ON gabinete_pg.* TO 'gabinete'@'localhost'; FLUSH PRIVILEGES;"
    & $mysqlExe -u root "--port=$portaDb" -e $sql
    if ($LASTEXITCODE -ne 0) { Falha 'Falha ao criar o banco gabinete_pg.' }
    @"
Gabinete PG - credenciais do MySQL (guarde em local seguro)
Porta: $portaDb
Administrador: root / $senhaRoot
Sistema: gabinete / $senhaApp  (banco gabinete_pg)
"@ | Set-Content -Path $Credenc -Encoding ASCII
    Write-Host "  credenciais salvas em $Credenc"
} else {
    Write-Host '  MySQL ja instalado; mantido.'
    if ((Get-Service $SvcMysql).Status -ne 'Running') { Start-Service $SvcMysql }
}

# ---------------------------------------------------------------- 5. Sistema
Etapa '5/8 Copiando o sistema Gabinete PG para C:\GabinetePG\app'
$tmpApp = Join-Path $Base 'tmp-app'
if (Test-Path $tmpApp) { Remove-Item $tmpApp -Recurse -Force }
Expand-Archive -LiteralPath $PacoteApp -DestinationPath $tmpApp -Force
$novo = Join-Path $tmpApp 'gabinete-pg'
New-Item -ItemType Directory -Force -Path $AppD | Out-Null
Copy-Item -Path (Join-Path $novo '*') -Destination $AppD -Recurse -Force
Remove-Item $tmpApp -Recurse -Force

$envArq = Join-Path $AppD '.env'
if (-not (Test-Path $envArq)) {
    Copy-Item (Join-Path $AppD '.env.example') $envArq
    $cred = Get-Content $Credenc
    $senhaApp = ([regex]::Match(($cred -join "`n"), 'Sistema: gabinete / (\S+)')).Groups[1].Value
    $portaCred = ([regex]::Match(($cred -join "`n"), 'Porta: (\d+)')).Groups[1].Value
    DefinirEnv $envArq 'APP_URL' $url
    DefinirEnv $envArq 'DB_PORT' $portaCred
    DefinirEnv $envArq 'DB_USERNAME' 'gabinete'
    DefinirEnv $envArq 'DB_PASSWORD' $senhaApp
    & $php (Join-Path $AppD 'artisan') key:generate --force
}

# ---------------------------------------------------------------- 6. Banco
Etapa '6/8 Criando as tabelas e importando os dados da primeira versao'
Push-Location $AppD
& $php artisan migrate --force --seed
if ($LASTEXITCODE -ne 0) { Pop-Location; Falha 'Falha ao criar as tabelas.' }
& $php artisan optimize:clear | Out-Null
& $php artisan config:cache | Out-Null  # Apache no Windows: .env lido em cache evita perder a configuração com várias requisições
Pop-Location

# ---------------------------------------------------------------- 7. Apache como servico
Etapa '7/8 Ligando o Apache como servico do Windows'
if (-not $apacheJaInstalado) {
    & $httpd -k install -n $SvcApache
}
Start-Service $SvcApache
Start-Sleep -Seconds 3
try {
    $r = Invoke-WebRequest -Uri "$url/login" -UseBasicParsing -TimeoutSec 20
    Write-Host "  resposta do sistema: HTTP $($r.StatusCode)"
} catch {
    Falha "O Apache ligou, mas $url/login nao respondeu: $($_.Exception.Message). Veja C:\GabinetePG\apache\logs\error.log"
}

# Atalho na area de trabalho
$desk = [Environment]::GetFolderPath('Desktop')
@"
[InternetShortcut]
URL=$url
IconFile=$AppD\public\favicon.ico
IconIndex=0
"@ | Set-Content -Path (Join-Path $desk 'Gabinete PG (servidor local).url') -Encoding ASCII

# ---------------------------------------------------------------- 8. Usuario
Etapa '8/8 Usuario do Gabinete'
$resp = Read-Host 'Deseja criar ou redefinir a senha de um usuario do Gabinete agora? (S/N)'
if ($resp -match '^[sS]') {
    $login = Read-Host 'Usuario (ex.: maria.silva)'
    $nome = Read-Host 'Nome completo'
    $seg = Read-Host 'Senha (minimo 8 caracteres)' -AsSecureString
    $senha = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($seg))
    Push-Location $AppD
    & $php artisan gabinete:usuario $login "--nome=$nome" "--senha=$senha"
    Pop-Location
}

Write-Host ''
Write-Host '============================================================' -ForegroundColor Green
Write-Host "  Pronto. O Gabinete PG esta em  $url" -ForegroundColor Green
Write-Host '  Apache e MySQL ficam ligados como servicos do Windows.' -ForegroundColor Green
Write-Host "  Credenciais do MySQL: $Credenc" -ForegroundColor Green
Write-Host '============================================================' -ForegroundColor Green
Start-Process $url
Stop-Transcript | Out-Null
Read-Host 'Pressione Enter para fechar'
