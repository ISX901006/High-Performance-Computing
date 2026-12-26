#!/bin/bash
# 用法：./scaling.sh [程式]    依序用 1、2、4 個 thread 執行並記錄時間
set -euo pipefail                      # 出錯就停、用到未定義變數就停
prog=${1:-./pi}                        # 沒給參數就用 ./pi
log="scaling_$(basename "$prog").log"  # $( ) 取得指令的輸出

if [[ ! -x "$prog" ]]; then            # 檔案不存在或不能執行
    echo "找不到可執行檔：$prog" >&2
    exit 1
fi

: > "$log"                             # 清空記錄檔
for p in 1 2 4; do
    start=$(date +%s%N)                # 奈秒
    OMP_NUM_THREADS=$p "$prog" > /dev/null
    end=$(date +%s%N)
    ms=$(( (end - start) / 1000000 ))  # 整數運算
    echo "p=$p  ${ms} ms" | tee -a "$log"
done
