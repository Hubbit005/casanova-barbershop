#!/usr/bin/env bash
# Materiał lotu na podstronie perfum (silnik scroll-craft, tryb worldflight).
# Źródła: source/higgsfield/lot/{a1,b1,a2,b2,a3,b3}.mp4 (Higgsfield) i source/higgsfield/scena_4k.png.
#   a = uniesienie i wyjazd flakonu do widza, b = obrót 360°, r = powrót na postument (odwrócone a).
# Wynik: public/media/flight/<leg>.mp4 (1080p, GOP 8), <leg>-m.mp4 (720p, GOP 4), <leg>.webp (plakat),
#        scena.webp (kadr otwarcia i formularza).
# Plakaty i klatki spoin są wyciągane z ZAKODOWANYCH plików (to, co faktycznie dekoduje przeglądarka).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/source/higgsfield/lot"
OUT="$ROOT/public/media/flight"
ENC="$ROOT/.claude/skills/scroll-craft/scripts/encode.sh"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

for i in 1 2 3; do
  for kind in a b; do
    bash "$ENC" "$SRC/$kind$i.mp4" "$OUT/$kind$i.mp4"
    bash "$ENC" "$SRC/$kind$i.mp4" "$OUT/$kind$i-m.mp4" mobile
  done
  # powrót na postument: ten sam ruch co uniesienie, od końca (spoiny pasują klatka w klatkę)
  ffmpeg -v error -y -i "$SRC/a$i.mp4" -vf reverse -an -c:v libx264 -crf 12 -preset fast "$TMP/r$i.mp4"
  bash "$ENC" "$TMP/r$i.mp4" "$OUT/r$i.mp4"
  bash "$ENC" "$TMP/r$i.mp4" "$OUT/r$i-m.mp4" mobile
done

for f in "$OUT"/*.mp4; do
  case "$f" in *-m.mp4) continue ;; esac
  ffmpeg -v error -y -i "$f" -frames:v 1 -vf "scale=1920:-2" -q:v 80 "${f%.mp4}.webp"
done
python3 -c "
from PIL import Image
im = Image.open('$ROOT/source/higgsfield/scena_4k.png').convert('RGB')
im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS).save('$OUT/scena.webp', quality=82, method=6)
"
du -sh "$OUT"
