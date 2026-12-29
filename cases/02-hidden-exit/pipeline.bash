#!/usr/bin/env bash
# Run with bash, not sh. This file intentionally observes a failing command.
set +e
set +o pipefail
if [[ "$1" == guarded ]]; then
  set -o pipefail
fi

"$2" suite.mjs | tail -n 1
# Capture both on the very next line. Even an assignment resets PIPESTATUS.
statuses=("$?" "${PIPESTATUS[@]}")
printf '%s %s %s\n' "${statuses[@]}" >&2
exit "${statuses[0]}"
