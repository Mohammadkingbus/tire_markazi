#!/usr/bin/env bash
set -Eeuo pipefail
umask 022

if [[ "${1:-}" != --locked ]]; then
    # Keep the lock in flock's parent process so detached containers cannot inherit it.
    flock --close --wait 60 --conflict-exit-code 75 /run/lock/tire-markazi-frontend.lock \
        "$0" --locked || {
        status=$?
        if (( status == 75 )); then
            echo 'Another frontend deployment holds the production lock' >&2
        fi
        exit "$status"
    }
    exit 0
fi

cd /opt/tire-markazi
frontend=/opt/tire-markazi/frontend
container=tire-markazi_frontend_1

IFS= read -r -t 30 -n 41 revision
[[ "$revision" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid revision' >&2; exit 1; }

stage=$(mktemp -d "$frontend/.incoming.XXXXXX")
rollback=$(mktemp -d "$frontend/.rollback.XXXXXX")
committed=false

restart_frontend() {
    /usr/bin/podman-compose up -d --no-deps --force-recreate --no-build frontend
}

cleanup() {
    local status=$?
    trap - EXIT
    if [[ "$committed" == false && -d "$rollback/.output" ]]; then
        echo 'Restoring the previous frontend bundle' >&2
        if [[ -d "$frontend/.output" ]]; then
            mv -- "$frontend/.output" "$stage/rejected-output"
        fi
        mv -- "$rollback/.output" "$frontend/.output"
        if ! restart_frontend; then
            echo 'Previous bundle was restored on disk. Check the frontend container.' >&2
        fi
    fi
    rm -rf -- "$stage" "$rollback"
    exit "$status"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

timeout 90s head -c 67108865 > "$stage/frontend.tar.gz"
if (( $(stat -c %s "$stage/frontend.tar.gz") > 67108864 )); then
    echo 'Compressed bundle exceeds 64 MiB' >&2
    exit 1
fi

python3 - "$stage" <<'PY'
import sys
import tarfile
from pathlib import Path, PurePosixPath

stage = Path(sys.argv[1])
total = 0
with tarfile.open(stage / "frontend.tar.gz", "r:gz") as bundle:
    for count, member in enumerate(bundle, start=1):
        path = PurePosixPath(member.name)
        total += member.size
        if count > 20_000 or total > 256 * 1024 * 1024:
            raise SystemExit("Bundle exceeds extraction limits")
        if (not path.parts or path.parts[0] != ".output" or ".." in path.parts
                or not (member.isdir() or member.isfile())):
            raise SystemExit(f"Unexpected bundle entry: {member.name!r}")
        bundle.extract(member, stage, filter="data")

output = stage / ".output"
if not (output / "server/index.mjs").is_file() or not (output / "public").is_dir():
    raise SystemExit("Bundle is missing the Nitro Node entry point or public assets")
PY

mv -- "$frontend/.output" "$rollback/.output"
mv -- "$stage/.output" "$frontend/.output"
restart_frontend

smoke_test() {
    /usr/bin/podman exec "$container" node --input-type=module -e '
        const get = async (url) => {
            const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
            if (!response.ok) throw new Error(`${response.status} ${url}`);
            return response;
        };
        const origin = "http://127.0.0.1:3000";
        const api = process.env.TIRE_INTERNAL_API_BASE_URL;
        const [home, catalog, products] = await Promise.all([
            get(`${origin}/`).then((response) => response.text()),
            get(`${origin}/tires`).then((response) => response.text()),
            get(`${api}/products?per_page=1`).then((response) => response.json()),
        ]);
        if (!home.includes("<!DOCTYPE html>") && !home.includes("<!doctype html>")) {
            throw new Error("SSR home did not return HTML");
        }
        const firstProduct = products.data[0]?.slug;
        if (firstProduct && !catalog.includes(`/tires/${firstProduct}`)) {
            throw new Error("SSR catalog is missing the first API product");
        }
    ' && curl -fsS --max-time 8 -o /dev/null https://markazitire.ir/tires
}

for attempt in {1..15}; do
    if smoke_test; then
        printf '%s\n' "$revision" > "$stage/revision"
        mv -- "$stage/revision" "$frontend/deployed-sha"
        committed=true
        rm -rf -- "$frontend/.previous"
        mv -- "$rollback/.output" "$frontend/.previous"
        printf 'Deployed frontend revision %s\n' "$revision"
        exit 0
    fi
    sleep 2
done

echo 'Frontend smoke tests failed' >&2
exit 1
