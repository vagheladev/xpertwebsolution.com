@echo off
set SSH_ASKPASS=d:\XPERTWEBSOLUTION.COM\scripts\askpass.bat
set SSH_ASKPASS_REQUIRE=force
set DISPLAY=1
ssh -o StrictHostKeyChecking=no ubuntu@72.61.16.136 %*
