#!/usr/bin/env bash
# Chạy một bài của Tuần 2.  Cách dùng:  ./chay.sh <số bài 1-6> [tham số thêm cho Spring]
# Ví dụ:  ./chay.sh 4 --debug      |      ./chay.sh 6 --spring.profiles.active=prod
set -e
cd "$(dirname "$0")"
case "$1" in
  1) MAIN=com.example.springcore.bai1_ioc.Bai1App ;;
  2) MAIN=com.example.springcore.bai2_vongdoi.Bai2App ;;
  3) MAIN=com.example.springcore.bai3_scope.Bai3App ;;
  4) MAIN=com.example.springcore.bai4_autoconfig.Bai4App ;;
  5) MAIN=com.example.springcore.bai5_aop.Bai5App ;;
  6) MAIN=com.example.springcore.bai6_profiles.Bai6App ;;
  *) echo "Cách dùng: ./chay.sh <1-6> [tham số]"; echo "  1 IoC/DI | 2 Vòng đời bean | 3 Scope | 4 Auto-config | 5 AOP | 6 Profiles"; exit 1 ;;
esac
shift
./mvnw -q spring-boot:run -Dspring-boot.run.main-class="$MAIN" -Dspring-boot.run.arguments="$*"
