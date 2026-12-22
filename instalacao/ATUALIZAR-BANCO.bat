@echo off
chcp 65001 >nul
title Gabinete PG - atualizar banco de dados
cd /d "D:\Projeto PGE\painel-procurador-geral"
echo Atualizando o banco de dados do Gabinete PG...
echo.
"C:\GabinetePG\php\php.exe" artisan migrate --force
if errorlevel 1 (
  echo.
  echo *** Nao foi possivel atualizar o banco. Envie esta tela ao Claude. ***
) else (
  "C:\GabinetePG\php\php.exe" artisan optimize:clear >nul 2>&1
  rem Apache no Windows atende em varias linhas ao mesmo tempo e a leitura do .env nao e segura nisso:
  rem com a configuracao em cache o sistema nao perde o .env no meio de varias gravacoes.
  "C:\GabinetePG\php\php.exe" artisan config:cache >nul 2>&1
  echo.
  echo Pronto. Recarregue o sistema no navegador com Ctrl+F5.
)
echo.
pause
