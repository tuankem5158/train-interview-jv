@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Java TL Coach ===
echo Dang build (lan dau can mang de tai thu vien, vai phut)...
if exist ".tools\apache-maven-3.9.9\bin\mvn.cmd" (
  call ".tools\apache-maven-3.9.9\bin\mvn.cmd" -q -DskipTests package
) else (
  call mvn -q -DskipTests package
)
if errorlevel 1 (
  echo Build loi. Kiem tra da cai Java 17 va co mang.
  pause
  exit /b 1
)
echo Mo trinh duyet tai http://localhost:8080/  (dong cua so nay de tat may chu)
start "" http://localhost:8080/
java -jar target\java-tl-coach-1.0.0.jar
pause
