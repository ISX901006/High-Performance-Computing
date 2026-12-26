#!/bin/bash
count=3
name=""
if [[ "$name" == "yes" ]]; then
    echo "yes"
fi
cd /tmp || exit 1
echo "count=$count, 目前在 $PWD"
