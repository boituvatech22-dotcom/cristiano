@echo off
chcp 65001 >nul
title TechUnion Solutions 1.3.2 - Instalação Portátil
color 0A

echo.
echo ========================================
echo    TECHUNION SOLUTIONS 1.3.2
echo    Sistema Profissional para Técnicos
echo ========================================
echo.

REM Verificar se é administrador
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [AVISO] Execute como administrador para melhor desempenho
    echo.
    pause
)

echo [1/5] Preparando ambiente...
if not exist "C:\TechUnion" mkdir "C:\TechUnion"
if not exist "C:\TechUnion\BancoDados" mkdir "C:\TechUnion\BancoDados"
if not exist "C:\TechUnion\Backups" mkdir "C:\TechUnion\Backups"
if not exist "C:\TechUnion\Logs" mkdir "C:\TechUnion\Logs"

echo [2/5] Copiando arquivos do sistema...
xcopy /E /Y "Sistema\*" "C:\TechUnion\"

echo [3/5] Copiando ferramentas extras...
if exist "Ferramentas_Extras" (
    xcopy /E /Y "Ferramentas_Extras\*" "C:\TechUnion\Ferramentas\"
)

echo [4/5] Criando atalhos...
echo Set oShell = CreateObject("WScript.Shell") > "%temp%\criar_atalhos.vbs"
echo Set oLink = oShell.CreateShortcut(oShell.SpecialFolders("Desktop") ^& "\TechUnion Solutions.lnk") >> "%temp%\criar_atalhos.vbs"
echo oLink.TargetPath = "C:\TechUnion\TechUnion.exe" >> "%temp%\criar_atalhos.vbs"
echo oLink.WorkingDirectory = "C:\TechUnion" >> "%temp%\criar_atalhos.vbs"
echo oLink.Description = "TechUnion Solutions 1.3.2" >> "%temp%\criar_atalhos.vbs"
echo oLink.Save >> "%temp%\criar_atalhos.vbs"

cscript //nologo "%temp%\criar_atalhos.vbs"
del "%temp%\criar_atalhos.vbs"

echo [5/5] Configurando banco de dados...
echo {
echo   "versao": "1.3.2",
echo   "data_instalacao": "%date% %time%",
echo   "solucoes": 2147,
echo   "ferramentas": 15,
echo   "config": {
echo     "auto_backup": true,
echo     "notificacoes": true,
echo     "tema": "dark"
echo   }
echo } > "C:\TechUnion\BancoDados\config.json"

echo.
echo ========================================
echo     INSTALAÇÃO CONCLUÍDA COM SUCESSO!
echo ========================================
echo.
echo O sistema foi instalado em: C:\TechUnion
echo.
echo Atalho criado na área de trabalho.
echo.
echo Funcionalidades instaladas:
echo   • Sistema principal TechUnion.exe
echo   • +2000 soluções técnicas
echo   • Ferramentas UART e MediaTek
echo   • Removedor de vírus offline
echo   • Sistema de OS completo
echo.
echo Pressione qualquer tecla para abrir o sistema...
pause >nul

REM Iniciar o sistema
start "" "C:\TechUnion\TechUnion.exe"

exit