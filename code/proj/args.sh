#!/bin/bash
show() { echo "  $# 個參數"; for a in "$@"; do echo "  [$a]"; done; }
echo '"$@":'; show "$@"
echo '"$*":'; show "$*"
echo '$@ 不加引號:'; show $@
