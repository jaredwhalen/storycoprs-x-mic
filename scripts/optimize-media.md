# Media optimization log

Log exact commands used to optimize videos and images for the web so they can be re-run or debugged.

## Conventions

- Source files stay in `admin/` (or a future `assets/source/`) — never overwrite masters.
- Optimized outputs go under `static/media/` (create when first assets land).
- Record: date, operator, source path, output path, command, approximate before/after size.
- Prefer: compressed MP4/WebM for video; WebP/AVIF + fallback PNG/JPG for stills; SVG for logos/icons when possible.
- Hero loop: silent, no controls, short loop — keep under a few MB if feasible.

## Log

| Date | Operator | Source | Output | Command | Notes |
| --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | No optimizations yet (prototype scaffold). |

## Example commands (do not run until assets exist)

```bash
# Video (example — adjust CRF / scale to taste)
# ffmpeg -i "admin/Videos for Video Page/SOURCE.mp4" -an -vf "scale=1280:-2" -c:v libx264 -crf 28 -movflags +faststart "static/media/videos/OUT.mp4"

# Still (example)
# magick "assets/source/still.png" -resize 1600x -quality 82 "static/media/stills/OUT.webp"
```
