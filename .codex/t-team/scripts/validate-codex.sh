#!/bin/sh
set -eu
script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
python_bin=python3
if ! "$python_bin" -c 'import tomllib' >/dev/null 2>&1; then
    for candidate in python3.13 python3.12 python3.11; do
        if command -v "$candidate" >/dev/null 2>&1 && "$candidate" -c 'import tomllib' >/dev/null 2>&1; then
            python_bin=$candidate
            break
        fi
    done
fi
exec "$python_bin" "$script_dir/validate.py" "$@"
