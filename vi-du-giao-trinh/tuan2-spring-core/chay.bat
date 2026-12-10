@echo off
rem Chay mot bai cua Tuan 2.  Cach dung:  chay.bat ^<so bai 1-6^> [tham so them]
rem Vi du:  chay.bat 4 --debug      chay.bat 6 --spring.profiles.active=prod
cd /d "%~dp0"
set MAIN=
if "%1"=="1" set MAIN=com.example.springcore.bai1_ioc.Bai1App
if "%1"=="2" set MAIN=com.example.springcore.bai2_vongdoi.Bai2App
if "%1"=="3" set MAIN=com.example.springcore.bai3_scope.Bai3App
if "%1"=="4" set MAIN=com.example.springcore.bai4_autoconfig.Bai4App
if "%1"=="5" set MAIN=com.example.springcore.bai5_aop.Bai5App
if "%1"=="6" set MAIN=com.example.springcore.bai6_profiles.Bai6App
if "%MAIN%"=="" (
  echo Cach dung: chay.bat ^<1-6^> [tham so]
  echo   1 IoC/DI ^| 2 Vong doi bean ^| 3 Scope ^| 4 Auto-config ^| 5 AOP ^| 6 Profiles
  exit /b 1
)
shift
set ARGS=
:loop
if "%~1"=="" goto run
set ARGS=%ARGS% %1
shift
goto loop
:run
chcp 65001 >nul
call mvnw.cmd -q spring-boot:run -Dspring-boot.run.main-class=%MAIN% "-Dspring-boot.run.arguments=%ARGS%"
