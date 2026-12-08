#!/usr/bin/env bash
# T40.3 (8-dic-2026): TypeScript errors may only go down. 150 errors before T40, 44 after the
# type-only fixes of T40 (index-signature access, exactOptionalPropertyTypes). Lower MAX when you fix more.
MAX=${TSC_MAX:-44}
n=$(npx tsc --noEmit -p . 2>&1 | grep -c "error TS")
echo "tsc: $n errores (máximo permitido $MAX)"
[ "$n" -le "$MAX" ]
