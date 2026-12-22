@echo off
chcp 65001 >nul
cd /d "D:\Projeto PGE\painel-procurador-geral"
"C:\GabinetePG\php\php.exe" artisan gabinete:exemplos-historico --remover
echo.
pause
