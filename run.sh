#!/usr/bin/env bash

cd "$(dirname "$0")" || exit 1

export PLANT_TREE_PARTICIPANT_TOKEN="1540f03ff8406f16"
export PLANT_TREE_ADMIN_TOKEN="18617cc1bb87b882a70f4221"

exec python3 server.py --host 0.0.0.0 --port 8003 \
  --allowed-host '*' \
  "$@"
