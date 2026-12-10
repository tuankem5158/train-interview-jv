#!/usr/bin/env bash
# Chạy một bài ví dụ theo mã bài.  Cách dùng:
#   ./chay-bai.sh B01        Tuần 1 – file tuan1-java-core/B01_*.java
#   ./chay-bai.sh T2-3       Tuần 2 – bài 3 của tuan2-spring-core
#   ./chay-bai.sh T3-1       Tuần 3–4 – chạy một test của tuan3-4-order-api
#   ./chay-bai.sh MA01       Mở rộng A – Java nâng cao (cần Java 21)
#   ./chay-bai.sh MB01       Mở rộng B – Spring & dữ liệu
#   ./chay-bai.sh MC01       Mở rộng C – Kiến trúc
#   ./chay-bai.sh list       Liệt kê tất cả bài
# Tham số sau mã bài được chuyển tiếp cho bài (ví dụ: ./chay-bai.sh T2-6 --spring.profiles.active=prod).
# Cờ JVM cho bài một file (B, MA, MC) đặt qua JAVA_OPTS, ví dụ: JAVA_OPTS="-Xlog:gc" ./chay-bai.sh MA07
set -e
shopt -s nullglob
ROOT="$(cd "$(dirname "$0")" && pwd)"
ID="$(echo "${1:-}" | tr '[:lower:]' '[:upper:]')"
shift || true

# Tìm java đủ phiên bản: $1 = phiên bản tối thiểu (17 hoặc 21)
find_java() {
  local need="$1" c v
  for c in "${JAVA_HOME:+$JAVA_HOME/bin/java}" "$(command -v java)" "$HOME"/.jdks/*/bin/java /usr/lib/jvm/*/bin/java; do
    [ -x "$c" ] || continue
    v="$("$c" -version 2>&1 | grep -m1 'version "' | sed -E 's/.*version "([0-9]+).*/\1/')"
    if [ "$v" -ge "$need" ] 2>/dev/null; then echo "$c"; return 0; fi
  done
  echo "Không tìm thấy Java $need trở lên. Cài JDK $need hoặc đặt JAVA_HOME." >&2
  return 1
}

# Tiêu đề bài: dòng đầu tiên có chữ "Bài" trong comment đầu file
title_of() { grep -m1 -E '^\s*\*\s*Bài' "$1" 2>/dev/null | sed -E 's/^\s*\*\s*//'; }

run_single_file() {   # $1 = thư mục, $2 = phiên bản Java tối thiểu
  local f; f="$(ls "$ROOT/$1/${ID}"_*.java 2>/dev/null | head -1)"
  [ -n "$f" ] || { echo "Không có bài $ID trong $1/"; exit 1; }
  local java; java="$(find_java "$2")"
  echo ">>> $ID – $(title_of "$f")"
  echo ">>> File: ${f#$ROOT/}"
  echo
  cd "$ROOT/$1" && exec "$java" $JAVA_OPTS "$(basename "$f")" "$@"
}

list_lessons() {
  local f
  echo "Tuần 1 – Java Core (tuan1-java-core/):"
  for f in "$ROOT"/tuan1-java-core/B[0-9][0-9]_*.java; do b="$(basename "$f")"; printf "  %-6s %s\n" "${b%%_*}" "$(title_of "$f")"; done
  echo "Tuần 2 – Spring Core (tuan2-spring-core/):"
  for f in "$ROOT"/tuan2-spring-core/src/main/java/com/example/springcore/bai*/Bai*App.java; do
    n="$(basename "$f" | sed -E 's/Bai([0-9]+)App.java/\1/')"; printf "  %-6s %s\n" "T2-$n" "$(title_of "$f")"; done
  echo "Tuần 3–4 – Order API (tuan3-4-order-api/, chạy test):"
  printf "  %-6s %s\n" T3-1 "Lỗi N+1 – NPlusOneTest" T3-2 "Vòng đời entity – EntityLifecycleTest" \
    T4-1 "Unit test với Mockito – OrderServiceTest" T4-2 "Web slice test – ProductControllerTest" \
    T4-3 "Integration test cả luồng – OrderFlowIntegrationTest" T4 "Chạy toàn bộ test"
  if [ -d "$ROOT/mo-rong-a-java-nang-cao" ]; then
    echo "Mở rộng A – Java nâng cao (mo-rong-a-java-nang-cao/, Java 21):"
    for f in "$ROOT"/mo-rong-a-java-nang-cao/MA[0-9][0-9]_*.java; do b="$(basename "$f")"; printf "  %-6s %s\n" "${b%%_*}" "$(title_of "$f")"; done
  fi
  if [ -d "$ROOT/mo-rong-b-spring-data" ]; then
    echo "Mở rộng B – Spring & dữ liệu (mo-rong-b-spring-data/):"
    printf '%s\n' "$ROOT"/mo-rong-b-spring-data/src/main/java/com/example/*/bai*/Bai*App.java | sort -V | while IFS= read -r f; do
      n="$(basename "$f" | sed -E 's/Bai([0-9]+)App.java/\1/')"; printf "  %-6s %s\n" "$(printf 'MB%02d' "$((10#$n))")" "$(title_of "$f")"; done
  fi
  if [ -d "$ROOT/mo-rong-c-kien-truc" ]; then
    echo "Mở rộng C – Kiến trúc (mo-rong-c-kien-truc/):"
    for f in "$ROOT"/mo-rong-c-kien-truc/MC[0-9][0-9]_*.java; do b="$(basename "$f")"; printf "  %-6s %s\n" "${b%%_*}" "$(title_of "$f")"; done
  fi
}

# Chạy một test class của Order API
run_test() {
  cd "$ROOT/tuan3-4-order-api"
  echo ">>> $ID – ./mvnw test ${1:+-Dtest=$1}"
  echo
  JAVA_HOME="$(dirname "$(dirname "$(readlink -f "$(find_java 17)")")")" exec ./mvnw -q test ${1:+-Dtest=$1}
}

case "$ID" in
  ""|LIST|-H|--HELP) list_lessons ;;
  B[0-9][0-9])  run_single_file tuan1-java-core 17 "$@" ;;
  MA[0-9][0-9]) run_single_file mo-rong-a-java-nang-cao 21 "$@" ;;
  MC[0-9][0-9]) run_single_file mo-rong-c-kien-truc 17 "$@" ;;
  T2-[1-6])
    echo ">>> $ID – tuan2-spring-core/chay.sh ${ID#T2-}"; echo
    exec "$ROOT/tuan2-spring-core/chay.sh" "${ID#T2-}" "$@" ;;
  MB[0-9][0-9])
    [ -x "$ROOT/mo-rong-b-spring-data/chay.sh" ] || { echo "Chưa có mo-rong-b-spring-data/"; exit 1; }
    n=$((10#${ID#MB}))
    echo ">>> $ID – mo-rong-b-spring-data/chay.sh $n"; echo
    exec "$ROOT/mo-rong-b-spring-data/chay.sh" "$n" "$@" ;;
  T3-1) run_test NPlusOneTest ;;
  T3-2) run_test EntityLifecycleTest ;;
  T4-1) run_test OrderServiceTest ;;
  T4-2) run_test ProductControllerTest ;;
  T4-3) run_test OrderFlowIntegrationTest ;;
  T4)   run_test "" ;;
  *) echo "Không hiểu mã bài '$ID'. Xem danh sách:"; echo; list_lessons; exit 1 ;;
esac
