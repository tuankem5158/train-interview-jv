#!/usr/bin/env bash
# Mở giáo trình kèm "Phòng lab": chạy và sửa code bài ví dụ ngay trong trình duyệt.
#   ./hoc.sh                 chạy ở http://127.0.0.1:8000/ và mở trình duyệt
#   LAB_PORT=8001 ./hoc.sh   dùng cổng khác
#   ANTHROPIC_API_KEY=... ./hoc.sh   bật nút "Giải thích code đã sửa" (không bắt buộc)
cd "$(dirname "$0")"
PY="$(command -v python3 || command -v python)"
[ -n "$PY" ] || { echo "Cần Python 3 để chạy phòng lab."; exit 1; }
exec "$PY" vi-du-giao-trinh/lab/server.py --open "$@"
