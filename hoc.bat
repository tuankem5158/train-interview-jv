@echo off
rem Mo giao trinh kem "Phong lab" o http://127.0.0.1:8000/  (dat LAB_PORT de doi cong)
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 vi-du-giao-trinh\lab\server.py --open %*
) else (
  python vi-du-giao-trinh\lab\server.py --open %*
)
