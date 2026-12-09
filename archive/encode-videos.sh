#!/usr/bin/env bash
# Optimize archived masters into static/media/videos for HTML5 playback.
# Safe to re-run: skips valid outputs; writes *.partial.mp4 then renames.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/archive/videos-originals"
DST="$ROOT/static/media/videos"
LOGDIR="$ROOT/archive/encode-logs"
LOG="$LOGDIR/batch.log"

mkdir -p "$DST" "$LOGDIR"
: > "$LOG"

ok=0
fail=0
skip=0

encode_one() {
  local in="$1"
  local base out slog tmp before after pct
  base="$(basename "$in")"
  out="$DST/$base"
  slog="$LOGDIR/${base}.log"

  if [[ -f "$out" ]] && ffprobe -v error -show_entries format=duration -of csv=p=0 "$out" >/dev/null 2>&1; then
    after=$(stat -f%z "$out")
    if (( after > 100000 )); then
      echo "[skip] $base (already valid)" | tee -a "$LOG"
      skip=$((skip + 1))
      return 0
    fi
  fi

  echo "[start] $base" | tee -a "$LOG"
  tmp="$out.partial.mp4"
  rm -f "$tmp"

  if ffmpeg -y -hide_banner -i "$in" \
      -map 0:v:0 -map 0:a:0 \
      -sn \
      -c:v h264_videotoolbox -b:v 2500k -maxrate 3000k -bufsize 6000k \
      -allow_sw 1 -profile:v high -pix_fmt yuv420p \
      -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" \
      -c:a aac -b:a 96k -ac 2 -ar 48000 \
      -movflags +faststart \
      "$tmp" >"$slog" 2>&1 \
    && ffprobe -v error -show_entries format=duration -of csv=p=0 "$tmp" >/dev/null 2>&1; then
    mv "$tmp" "$out"
    before=$(stat -f%z "$in")
    after=$(stat -f%z "$out")
    pct=$(awk -v a="$after" -v b="$before" 'BEGIN { printf "%.0f", (a * 100) / b }')
    echo "[ok] $base  ${before} -> ${after} (${pct}%)" | tee -a "$LOG"
    ok=$((ok + 1))
  else
    rm -f "$tmp"
    echo "[fail] $base" | tee -a "$LOG"
    tail -8 "$slog" | tee -a "$LOG"
    fail=$((fail + 1))
    return 1
  fi
}

shopt -s nullglob
files=("$SRC"/*.mp4)
total=${#files[@]}
echo "Encoding $total videos from $SRC -> $DST" | tee -a "$LOG"

i=0
for f in "${files[@]}"; do
  i=$((i + 1))
  echo "---- ($i/$total) ----" | tee -a "$LOG"
  encode_one "$f" || true
done

echo "==== SUMMARY ====" | tee -a "$LOG"
echo "ok=$ok fail=$fail skip=$skip" | tee -a "$LOG"
du -sh "$DST" | tee -a "$LOG"

bad=0
for f in "$DST"/*.mp4; do
  [[ -f "$f" ]] || continue
  if ! ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" >/dev/null 2>&1; then
    echo "INVALID: $(basename "$f")" | tee -a "$LOG"
    bad=$((bad + 1))
  fi
done
echo "files=$(ls "$DST"/*.mp4 2>/dev/null | wc -l | tr -d ' ') invalid=$bad" | tee -a "$LOG"
ls -lh "$DST"/*.mp4 | awk '{ print $5, $9 }' | sed "s|$DST/||" | tee -a "$LOG"

exit "$fail"
