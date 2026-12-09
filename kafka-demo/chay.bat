@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Kafka Demo ===
echo [1/3] Bat Kafka bang Docker...
docker compose up -d
if errorlevel 1 (echo Docker loi. Hay mo Docker Desktop truoc. & pause & exit /b 1)
echo [2/3] Build ung dung...
set MVN=mvn
if exist "..\java-tl-coach\.tools\apache-maven-3.9.9\bin\mvn.cmd" set MVN=..\java-tl-coach\.tools\apache-maven-3.9.9\bin\mvn.cmd
call %MVN% -q -DskipTests package
if errorlevel 1 (echo Build loi. & pause & exit /b 1)
echo [3/3] Chay ung dung tai http://localhost:8081/
start "" http://localhost:8081/
java -jar target\kafka-demo-1.0.0.jar
pause
