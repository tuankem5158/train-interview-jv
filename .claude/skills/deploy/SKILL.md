---
name: deploy
description: Deploy java-tl-coach (Spring Boot) len Droplet DigitalOcean 165.232.172.134. Dung khi nguoi dung noi "deploy", "keep deploy", "day len server", "cap nhat server".
---

# Deploy java-tl-coach len DigitalOcean

Muc tieu: build lai jar tren may Windows, upload len server, restart service, kiem tra site song.
Chay tu dau den cuoi, khong hoi lai tru khi gap loi (xem muc "Khi gap loi").

## Thong tin co dinh
- Server: `root@165.232.172.134` (Ubuntu 24.04, 1 GB RAM, Singapore)
- Khoa SSH: `%USERPROFILE%\.ssh\tryhard` (co passphrase)
- Project local: `d:\2026++\TL-Java-Thomas\TL - Java - Thomas\java-tl-coach`
- Jar sau build: `target\java-tl-coach-1.0.0.jar`
- Tren server: jar o `/opt/tlcoach/app.jar`, du lieu H2 o `/opt/tlcoach/data/`, service `tlcoach`, Nginx proxy cong 80 -> 127.0.0.1:8080
- URL: http://165.232.172.134/

## Quy tac an toan
- KHONG bao gio xoa hoac ghi de `/opt/tlcoach/data/` (day la database that tren server).
- KHONG ghi passphrase SSH vao file nao ben trong repo hoac skill nay.
- Chi deploy len server nay. Khong dung khoa SSH khac trong `~/.ssh`.

## Buoc 0. Ket noi SSH
Thu lan luot, dung cach dau tien chay duoc:
1. Qua ssh-agent (neu da `ssh-add` khoa tryhard):
   `ssh -i $env:USERPROFILE\.ssh\tryhard -o IdentitiesOnly=yes -o BatchMode=yes root@165.232.172.134 "echo ok"`
2. Neu loi "Permission denied" do khoa co passphrase: hoi nguoi dung passphrase cua khoa tryhard, tao file `askpass.bat` (noi dung `@echo <passphrase>`) trong thu muc scratchpad cua phien, dat
   `SSH_ASKPASS=<duong dan askpass.bat>`, `SSH_ASKPASS_REQUIRE=force`, `DISPLAY=x`, roi chay lai lenh ssh/scp (bo `-o BatchMode=yes`).
   Cuoi phien nho xoa file `askpass.bat`.

## Buoc 1. Build (PowerShell)
```powershell
cd "d:\2026++\TL-Java-Thomas\TL - Java - Thomas\java-tl-coach"
.\.tools\apache-maven-3.9.9\bin\mvn.cmd -q -DskipTests package
```
Kiem tra `target\java-tl-coach-1.0.0.jar` ton tai va moi tao. (Dong "java -version" in ra stderr trong PowerShell co the bao loi gia, bo qua.)
Neu nguoi dung muon chay test thi bo `-DskipTests`.

## Buoc 2. Upload + thay jar (co backup)
```powershell
scp -i $env:USERPROFILE\.ssh\tryhard -o IdentitiesOnly=yes target\java-tl-coach-1.0.0.jar root@165.232.172.134:/opt/tlcoach/app.jar.new
ssh -i $env:USERPROFILE\.ssh\tryhard -o IdentitiesOnly=yes root@165.232.172.134 "cd /opt/tlcoach && cp -f app.jar app.jar.bak && mv -f app.jar.new app.jar && systemctl restart tlcoach"
```

## Buoc 3. Kiem tra
App Spring Boot mat khoang 25-40 giay de khoi dong tren may 1 GB; nginx tra 502 trong luc do la binh thuong.
```powershell
ssh -i $env:USERPROFILE\.ssh\tryhard -o IdentitiesOnly=yes root@165.232.172.134 "sleep 35; systemctl is-active tlcoach; curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/"
curl.exe -s -o NUL -w "public: %{http_code}" --max-time 15 http://165.232.172.134/
```
Thanh cong khi service `active` va ca hai ma HTTP deu la 200. Neu 502, doi them 15 giay roi thu lai 1-2 lan.

## Khi gap loi
- Build loi: doc loi Maven, bao nguoi dung, KHONG upload jar cu.
- Sau restart HTTP khong ve 200: xem `journalctl -u tlcoach -n 50 --no-pager`. Neu app khong len duoc, rollback:
  `ssh ... "cd /opt/tlcoach && mv -f app.jar.bak app.jar && systemctl restart tlcoach"` roi bao nguoi dung ro nguyen nhan.
- Het bo nho: kiem tra `free -m` (server co 1 GB swap, JVM gioi han `-Xmx384m`).

## Bao cao cuoi
Tom tat ngan: build OK/loi, thoi gian, trang thai service, ma HTTP, URL. Nhac neu da rollback.
Neu can doi cau hinh server (Nginx, service, HTTPS), lam rieng va hoi nguoi dung truoc, khong nam trong luong deploy mac dinh.
