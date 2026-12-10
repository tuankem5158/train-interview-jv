#!/usr/bin/env bash
# Chạy một bài của Mở rộng B.  Cách dùng:  ./chay.sh <số bài 1-7> [tham số thêm cho Spring]
# Ví dụ:  ./chay.sh 3 --logging.level.org.hibernate.SQL=DEBUG      |      ./chay.sh 7 --debug
set -e
cd "$(dirname "$0")"
case "$1" in
  1) MAIN=com.example.springdata.bai1_transaction.Bai1App ;;
  2) MAIN=com.example.springdata.bai2_locking.Bai2App ;;
  3) MAIN=com.example.springdata.bai3_jpa.Bai3App ;;
  4) MAIN=com.example.springdata.bai4_cache.Bai4App ;;
  5) MAIN=com.example.springdata.bai5_outbox.Bai5App ;;
  6) MAIN=com.example.springdata.bai6_flyway.Bai6App ;;
  7) MAIN=com.example.springdata.bai7_observability.Bai7App ;;
  *) echo "Cách dùng: ./chay.sh <1-7> [tham số]"; echo "  1 Transaction | 2 Locking | 3 JPA hiệu năng | 4 Cache | 5 Outbox/consumer | 6 Flyway & index | 7 Observability"; exit 1 ;;
esac
shift
./mvnw -q spring-boot:run -Dspring-boot.run.main-class="$MAIN" -Dspring-boot.run.arguments="$*"
