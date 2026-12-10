@echo off
rem Chay mot bai cua Mo rong B.  Cach dung:  chay.bat ^<so bai 1-7^> [tham so them]
rem Vi du:  chay.bat 3 --logging.level.org.hibernate.SQL=DEBUG      chay.bat 7 --debug
cd /d "%~dp0"
set MAIN=
if "%1"=="1" set MAIN=com.example.springdata.bai1_transaction.Bai1App
if "%1"=="2" set MAIN=com.example.springdata.bai2_locking.Bai2App
if "%1"=="3" set MAIN=com.example.springdata.bai3_jpa.Bai3App
if "%1"=="4" set MAIN=com.example.springdata.bai4_cache.Bai4App
if "%1"=="5" set MAIN=com.example.springdata.bai5_outbox.Bai5App
if "%1"=="6" set MAIN=com.example.springdata.bai6_flyway.Bai6App
if "%1"=="7" set MAIN=com.example.springdata.bai7_observability.Bai7App
if "%MAIN%"=="" (
  echo Cach dung: chay.bat ^<1-7^> [tham so]
  echo   1 Transaction ^| 2 Locking ^| 3 JPA hieu nang ^| 4 Cache ^| 5 Outbox/consumer ^| 6 Flyway ^& index ^| 7 Observability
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
