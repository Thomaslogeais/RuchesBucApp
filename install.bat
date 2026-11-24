@echo off
cd /d C:\Users\Thomas\Desktop\RuchesBucApp\frontend
echo [%TIME%] Starting npm install... > C:\Users\Thomas\Desktop\RuchesBucApp\install.log
npm install >> C:\Users\Thomas\Desktop\RuchesBucApp\install.log 2>&1
echo [%TIME%] npm install exit code: %ERRORLEVEL% >> C:\Users\Thomas\Desktop\RuchesBucApp\install.log
echo DONE > C:\Users\Thomas\Desktop\RuchesBucApp\install_done.flag
