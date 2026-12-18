@echo off
chcp 65001 >nul
title Painel de Informes - VERSAO 16
cd /d "%~dp0"
echo ============================================================
echo   PAINEL DE INFORMES - VERSAO 16
echo   Se nao estiver escrito VERSAO 16 aqui, voce abriu a pasta
echo   antiga. Feche e abra a pasta Painel-de-Informes-V16.
echo ============================================================
echo.

where node >nul 2>&1
if errorlevel 1 goto sem_node
where npm >nul 2>&1
if errorlevel 1 goto sem_node
echo Node encontrado:
node --version
echo.

rem Trabalha numa copia fora do OneDrive: o OneDrive segura arquivos
rem grandes e ja travou a instalacao antes.
set "DESTINO=%LOCALAPPDATA%\PainelInformes"
if "%LOCALAPPDATA%"=="" goto ficar
if /I "%CD%"=="%DESTINO%" goto ficar
if not exist "%DESTINO%\package.json" goto copiar
node -e "const fs=require('fs');const v=f=>{try{return fs.readFileSync(f,'utf8').match(/\"version\"\s*:\s*\"(\d+)\.(\d+)\.(\d+)\"/).slice(1).map(Number)}catch(e){return[0,0,0]}};const a=v('package.json'),b=v(process.env.DESTINO+'\\package.json');process.exit((a[0]-b[0]||a[1]-b[1]||a[2]-b[2])>=0?0:1)"
if errorlevel 1 goto ficar
:copiar
echo Preparando a copia de trabalho fora do OneDrive...
mkdir "%DESTINO%\src" >nul 2>&1
robocopy "%CD%\src" "%DESTINO%\src" /E /NFL /NDL /NJH /NJS >nul
if errorlevel 8 goto erro_copia
copy /Y package.json "%DESTINO%\" >nul
copy /Y package-lock.json "%DESTINO%\" >nul
copy /Y baixar-electron.js "%DESTINO%\" >nul
copy /Y ABRIR.bat "%DESTINO%\" >nul
copy /Y INSTALAR.md "%DESTINO%\" >nul 2>&1
copy /Y ATUALIZACAO.md "%DESTINO%\" >nul 2>&1
cd /d "%DESTINO%"
:ficar
echo Pasta de trabalho: %CD%
echo.

if exist "node_modules\electron\dist\electron.exe" goto conferir_exe

:preparar
echo Preparando o Painel de Informes pela primeira vez.
echo Isso pode demorar alguns minutos. Nao feche esta janela.
echo.
call npm install --ignore-scripts --no-audit --no-fund
set CODIGO=%ERRORLEVEL%
if not "%CODIGO%"=="0" goto erro_instalar
if exist "node_modules\electron\dist\electron.exe" goto conferir_exe

set ELECTRON_VER=33.4.11
set TAMANHO_ESPERADO=115028145
set URL_GITHUB=https://github.com/electron/electron/releases/download/v%ELECTRON_VER%/electron-v%ELECTRON_VER%-win32-x64.zip
set URL_ESPELHO=https://npmmirror.com/mirrors/electron/%ELECTRON_VER%/electron-v%ELECTRON_VER%-win32-x64.zip

echo.
echo Baixando a janela do programa, cerca de 110 MB.
echo.

echo Caminho 1 de 3: baixador do proprio Windows, fonte oficial...
curl.exe -L --fail --retry 3 --connect-timeout 30 -o electron.zip "%URL_GITHUB%"
set CODIGO=%ERRORLEVEL%
echo Caminho 1 terminou com codigo %CODIGO%.
call :conferir_zip
if "%ZIP_OK%"=="1" goto descompactar

echo.
echo Caminho 2 de 3: pelo Node, espelho oficial do Electron...
node baixar-electron.js "%URL_ESPELHO%" electron.zip
set CODIGO=%ERRORLEVEL%
echo Caminho 2 terminou com codigo %CODIGO%.
call :conferir_zip
if "%ZIP_OK%"=="1" goto descompactar

echo.
echo Caminho 3 de 3: pelo PowerShell, fonte oficial...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference='SilentlyContinue'; Invoke-WebRequest -Uri '%URL_GITHUB%' -OutFile 'electron.zip' -UseBasicParsing } catch { Write-Host 'ERRO REAL DO POWERSHELL:'; Write-Host $_.Exception.Message; if ($_.Exception.InnerException) { Write-Host $_.Exception.InnerException.Message }; exit 1 }"
set CODIGO=%ERRORLEVEL%
echo Caminho 3 terminou com codigo %CODIGO%.
call :conferir_zip
if "%ZIP_OK%"=="1" goto descompactar
goto erro_download

:conferir_zip
set ZIP_OK=0
if not exist electron.zip goto :eof
for %%F in (electron.zip) do set TAMANHO=%%~zF
set /a TAMANHO_MB=%TAMANHO%/1048576
echo Arquivo baixado: %TAMANHO% bytes, cerca de %TAMANHO_MB% MB. Esperado: %TAMANHO_ESPERADO% bytes.
if "%TAMANHO%"=="%TAMANHO_ESPERADO%" set ZIP_OK=1
goto :eof

:descompactar
echo.
echo Download conferido. Descompactando a janela do programa...
if exist "node_modules\electron\dist" rmdir /s /q "node_modules\electron\dist"
mkdir "node_modules\electron\dist" >nul 2>&1
tar.exe -xf electron.zip -C "node_modules\electron\dist"
set CODIGO=%ERRORLEVEL%
echo Descompactador do Windows terminou com codigo %CODIGO%.
if exist "node_modules\electron\dist\electron.exe" goto conferir_exe
echo Tentando descompactar pelo PowerShell...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Expand-Archive -Force 'electron.zip' 'node_modules\electron\dist' } catch { Write-Host 'ERRO REAL AO DESCOMPACTAR:'; Write-Host $_.Exception.Message; exit 1 }"
set CODIGO=%ERRORLEVEL%
echo PowerShell terminou com codigo %CODIGO%.
if exist "node_modules\electron\dist\electron.exe" goto conferir_exe
goto erro_descompactar

:conferir_exe
for %%F in ("node_modules\electron\dist\electron.exe") do set TAMANHO_EXE=%%~zF
set /a TAMANHO_EXE_MB=%TAMANHO_EXE%/1048576
echo Janela do programa conferida: electron.exe com %TAMANHO_EXE% bytes, cerca de %TAMANHO_EXE_MB% MB.
if %TAMANHO_EXE% GEQ 50000000 goto exe_ok
echo A janela do programa esta incompleta. Baixando de novo...
if "%JA_TENTOU%"=="1" goto erro_descompactar
set JA_TENTOU=1
rmdir /s /q "node_modules\electron\dist"
goto preparar
:exe_ok
echo|set /p="electron.exe">"node_modules\electron\path.txt"
if exist electron.zip del /q electron.zip

:abrir
echo.
echo Abrindo o Painel de Informes, versao 16...
start "" "node_modules\electron\dist\electron.exe" .
exit /b 0

:sem_node
echo.
echo ERRO: nao encontrei o Node.js neste computador.
echo Instale o Node.js LTS em https://nodejs.org e clique neste arquivo de novo.
echo.
pause
exit /b 1

:erro_copia
echo.
echo ERRO ao preparar a copia de trabalho fora do OneDrive.
echo Tire uma foto desta janela e mande para o Mestre.
echo.
pause
exit /b 1

:erro_instalar
echo.
echo ERRO ao baixar o que o programa precisa. Codigo: %CODIGO%
echo O erro real esta escrito acima, nesta janela.
echo Tire uma foto desta janela inteira e mande para o Mestre.
echo.
pause
exit /b 1

:erro_download
echo.
echo ERRO: nao consegui baixar a janela do programa por nenhum dos 3 caminhos.
echo O erro real de cada caminho esta escrito acima, nesta janela.
echo Tire uma foto desta janela inteira e mande para o Mestre.
echo.
pause
exit /b 1

:erro_descompactar
echo.
echo ERRO: baixou, mas nao consegui descompactar a janela do programa.
echo O erro real esta escrito acima, nesta janela.
echo Tire uma foto desta janela inteira e mande para o Mestre.
echo.
pause
exit /b 1
