# The Distance Between Summers — Kokoro TTS Audiobook Generator (VPS Guide)

## Folder Layout
- `parts/` — The 4 balanced audiobook script files tagged with `[SPEAKER]` and `[PAUSE X]`:
  - `The Distance Between Summers Audiobook-part 1.txt` (Front matter + Chapters 1–6)
  - `The Distance Between Summers Audiobook-part 2.txt` (Chapters 7–12)
  - `The Distance Between Summers Audiobook-part 3.txt` (Chapters 13–20)
  - `The Distance Between Summers Audiobook-part 4.txt` (Chapters 21–27 + Epilogue)
- `Photoes/` — 16:9 static cover images for each part (`The Distance Between Summers Audiobook-part 1.jpg` .. `part 4.jpg`)
- `voices.py` — Gender-matched character-to-Kokoro voice registry
- `generate_audiobook.py` — Multi-voice streaming Kokoro TTS engine (American `a` + British `b` pipelines)
- `generate_part_1.py` .. `generate_part_4.py` — Individual runners for each part
- `generate_all.py` — Batch runner for all 4 parts

## 1. Ubuntu / Debian VPS Setup
```bash
sudo apt-get update && sudo apt-get install -y espeak-ng ffmpeg python3-venv python3-pip
cd YouTube/Audiobooks
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

## 2. Verify Parsing Before Rendering
```bash
python3 generate_audiobook.py --part all --dry-run
```

## 3. Generate a Quick Voice Test Sample (First 20 Lines of Part 1)
```bash
python3 generate_part_1.py --sample-lines 20
```

## 4. Generate Full Audiobooks
Run one part at a time (or launch 4 terminals/tmux sessions in parallel on multi-core VPS):
```bash
python3 generate_part_1.py
python3 generate_part_2.py
python3 generate_part_3.py
python3 generate_part_4.py
```
Or render all 4 sequentially:
```bash
python3 generate_all.py
```
Rendered `.wav` and 192 kbps `.mp3` files are saved to `YouTube/Audiobooks/output/`.

## 5. Combine Static Cover Photo + Audio into a YouTube Video (MP4)
```bash
for i in 1 2 3 4; do
  ffmpeg -loop 1 -framerate 1 \
    -i "Photoes/The Distance Between Summers Audiobook-part ${i}.jpg" \
    -i "output/The Distance Between Summers Audiobook-part ${i}.mp3" \
    -c:v libx264 -tune stillimage -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p" \
    -c:a copy -shortest "output/The Distance Between Summers Audiobook-part ${i}.mp4"
done
```
