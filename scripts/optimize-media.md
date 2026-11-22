# Media optimization log

Log exact commands used to optimize videos and images for the web so they can be re-run or debugged.

## Conventions

- Source files stay in `admin/` (or a future `assets/source/`) — never overwrite masters.
- Optimized outputs go under `static/media/` (create when first assets land).
- Record: date, operator, source path, output path, command, approximate before/after size.
- Prefer: compressed MP4/WebM for video; WebP/AVIF + fallback PNG/JPG for stills; SVG for logos/icons when possible.
- Hero loop: silent, no controls, short loop — keep under a few MB if feasible (spark-heavy B&W may need ~6–7 MB at 720p).
- Git: `admin/Original Media/**` and loose `*.mp4`/`*.mov`/`*.webm` are gitignored; `static/media/**/*.{mp4,webm}` are force-allowed for commit.

## Log

| Date | Operator | Source | Output | Command | Notes |
| --- | --- | --- | --- | --- | --- |
| 2026-11-22 | cursor agent | `admin/Original Media/hero/storycorps-mic-report-hero-original.mp4` (21 022 061 B, 1920×1080, ~17.8 s, ~9.4 Mbps) | `static/media/hero/hero-loop.mp4` (6 988 344 B, 1280×720, silent H.264) | see commands below | CRF 22 @ 720p to limit macroblocking on angle-grinder sparks; stripped audio |
| 2026-11-22 | cursor agent | same | `static/media/hero/hero-loop.webm` (6 346 307 B, 1280×720, VP9) | see below | secondary `<source>` |
| 2026-11-22 | cursor agent | `hero-loop.mp4` | `static/media/hero/hero-poster.jpg` (157 334 B) | see below | frame at ~1 s |
| 2026-11-22 | cursor agent | `admin/Original Media/typology-icons/*.png` (6× 89×89 RGB, interim low-res) | `static/media/typology/*.png` | see typology commands below | strip + PNG compress; **hi-res replacements still needed** |
| 2026-11-22 | cursor agent | `admin/Original Media/section-4/focus-groups-canva-screenshot.png` (1754×1173 RGBA, ~2.45 MB; Canva premium screenshot) | `static/media/section-4/focus-groups.jpg` + `.webp` | see §4 commands below | interim; **need licensed hi-res or replacement** |

## Section 4 focus-groups background — exact commands (2026-11-22)

**Interim Canva screenshot** (premium asset could not be downloaded). Master archived under `admin/Original Media/section-4/` (gitignored). Replace before launch with a properly licensed file.

```bash
UPLOAD="/path/to/uploads/section-4/focus-groups-canva-screenshot.png"
ORIG="admin/Original Media/section-4"
WEB="static/media/section-4"
mkdir -p "$ORIG" "$WEB"
cp "$UPLOAD" "$ORIG/focus-groups-canva-screenshot.png"

magick "$ORIG/focus-groups-canva-screenshot.png" -strip -resize '1600x>' -quality 82 \
  "$WEB/focus-groups.jpg"
magick "$ORIG/focus-groups-canva-screenshot.png" -strip -resize '1600x>' -quality 80 \
  "$WEB/focus-groups.webp"
```

Wired in `src/content/layout.json` → `focus-groups.media.src` = `/media/section-4/focus-groups.jpg` (jpg for broad fallback; webp kept alongside).

### Section 4 size summary

| File | Bytes |
| --- | ---: |
| Original PNG (screenshot) | 2 571 612 (~2.45 MB) |
| `focus-groups.jpg` (1600×1070) | 172 175 (~168 KB) |
| `focus-groups.webp` (1600×1070) | 89 420 (~87 KB) |

## Typology icons — exact commands (2026-11-22)

**Interim low-res (89×89).** Upload order was not card order — mapped by symbolism (wall/X/?/neutral/smile/heart) to Dismissive→Eager script labels. Hi-res masters expected later; re-run strip step (or replace files) when they arrive.

Untouched originals (copy only; `admin/Original Media/` is gitignored):

```bash
UPLOAD="/path/to/uploads/typology-icons"
ORIG="admin/Original Media/typology-icons"
mkdir -p "$ORIG" "static/media/typology"

cp "$UPLOAD/04.png" "$ORIG/dismissive-x.png"              # X → Dismissive
cp "$UPLOAD/02.png" "$ORIG/reluctant-neutral-face.png"    # neutral face → Reluctant
cp "$UPLOAD/03.png" "$ORIG/uncertain-question.png"        # ? → Uncertain
cp "$UPLOAD/05.png" "$ORIG/open-smile.png"                # smile → Open
cp "$UPLOAD/01.png" "$ORIG/obstructed-wall.png"           # wall → Obstructed
cp "$UPLOAD/06.png" "$ORIG/eager-heart.png"               # heart → Eager
```

Web PNGs (no upscale; strip metadata + max PNG compression):

```bash
ORIG="admin/Original Media/typology-icons"
WEB="static/media/typology"
for name in dismissive-x reluctant-neutral-face uncertain-question open-smile obstructed-wall eager-heart; do
  magick "$ORIG/${name}.png" -strip \
    -define png:compression-level=9 -define png:compression-filter=5 \
    "$WEB/${name}.png"
done
```

### Typology size summary

| File | Original B | Web B |
| --- | ---: | ---: |
| `dismissive-x.png` | 4683 | 4215 |
| `reluctant-neutral-face.png` | 4064 | 3938 |
| `uncertain-question.png` | 3628 | 3471 |
| `open-smile.png` | 3939 | 3821 |
| `obstructed-wall.png` | 4927 | 4766 |
| `eager-heart.png` | 3879 | 3720 |

## Hero loop — exact commands (2026-11-22)

Untouched original (copy only, no re-encode):

```bash
mkdir -p "admin/Original Media/hero" "static/media/hero"
cp "/path/to/uploads/StoryCorps_More_in_Common_Report_Videos_63e7.mp4" \
  "admin/Original Media/hero/storycorps-mic-report-hero-original.mp4"
```

H.264 silent loop (primary):

```bash
ffmpeg -y -i "admin/Original Media/hero/storycorps-mic-report-hero-original.mp4" \
  -an \
  -vf "scale=1280:-2" \
  -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p \
  -movflags +faststart \
  "static/media/hero/hero-loop.mp4"
```

WebM secondary:

```bash
ffmpeg -y -i "admin/Original Media/hero/storycorps-mic-report-hero-original.mp4" \
  -an \
  -vf "scale=1280:-2" \
  -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 \
  "static/media/hero/hero-loop.webm"
```

Poster still:

```bash
ffmpeg -y -ss 1 -i "static/media/hero/hero-loop.mp4" \
  -frames:v 1 -q:v 3 \
  "static/media/hero/hero-poster.jpg"
```

### Size summary

| File | Bytes |
| --- | ---: |
| Original MP4 | 21 022 061 (~20 MB) |
| `hero-loop.mp4` | 6 988 344 (~6.7 MB) |
| `hero-loop.webm` | 6 346 307 (~6.1 MB) |
| `hero-poster.jpg` | 157 334 (~154 KB) |

## Example commands (do not run until assets exist)

```bash
# Video (example — adjust CRF / scale to taste)
# ffmpeg -i "admin/Videos for Video Page/SOURCE.mp4" -an -vf "scale=1280:-2" -c:v libx264 -crf 28 -movflags +faststart "static/media/videos/OUT.mp4"

# Still (example)
# magick "assets/source/still.png" -resize 1600x -quality 82 "static/media/stills/OUT.webp"
```
