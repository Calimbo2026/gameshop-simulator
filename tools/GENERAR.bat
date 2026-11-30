@echo off
setlocal
cd /d "%~dp0"
if not exist salida mkdir salida
set "BL="
for /f "delims=" %%i in ('where blender 2^>nul') do if not defined BL set "BL=%%i"
if not defined BL for /d %%d in ("%ProgramFiles%\Blender Foundation\Blender*") do if exist "%%d\blender.exe" set "BL=%%d\blender.exe"
if not defined BL for /d %%d in ("%ProgramFiles(x86)%\Steam\steamapps\common\Blender*") do if exist "%%d\blender.exe" set "BL=%%d\blender.exe"
if not defined BL (
  echo NO ENCONTRE BLENDER > salida\registro.txt
  echo No encontre Blender en esta computadora. Avisale a Claude.
  pause
  exit /b 1
)
echo Usando: %BL% > salida\registro.txt
echo Generando modelos con Blender. Puede tardar unos minutos...
for %%f in (tools\blender\m_*.py) do (
  echo === %%f >> salida\registro.txt
  "%BL%" --background --factory-startup --python "%%f" >> salida\registro.txt 2>&1
)
echo TERMINADO >> salida\registro.txt
echo.
echo Listo. Ya podes cerrar esta ventana y avisarle a Claude.
pause
