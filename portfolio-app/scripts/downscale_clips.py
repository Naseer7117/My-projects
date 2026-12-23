# Shrink the installed mascot clips from the 260x360 normalize canvas to 195x270
# (exactly 0.75x, same 13:18 aspect, so COMPANION_POSE_ASPECT and the size lock
# hold). The mascot renders at 104-132 CSS px, so 270 px still covers a 2x
# retina desktop; side-by-side checks at 1x/2x on dark + light showed no visible
# change, for ~40% fewer bytes (Lighthouse flagged the 1 MB idle clip).
#
# Pipeline position: convert -> normalize_clips.py (260x360) -> install ->
# THIS. Idempotent: only clips still at 260x360 are touched, so re-running it
# never shrinks a clip twice. Keeps each clip's exact per-frame durations and
# loop count (read from the raw ANMF chunks -- Pillow can't read WebP
# durations), resamples in premultiplied alpha (no dark fringes), and refuses
# to write a clip whose frames/durations/loop don't survive the round trip.
# Run from portfolio-app/: py -3.12 scripts\downscale_clips.py
import glob, os, struct
from PIL import Image, ImageSequence

MDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "assets", "mascot")
SRC_SIZE, OUT_SIZE = (260, 360), (195, 270)
QUALITY, ALPHA_QUALITY = 75, 70


def read_durations(path):
    """True per-frame durations (ms) from the WebP ANMF chunks."""
    b = open(path, "rb").read()
    i, durs = 12, []
    while i < len(b) - 8:
        fourcc, size = b[i:i + 4], struct.unpack("<I", b[i + 4:i + 8])[0]
        if fourcc == b"ANMF":
            pl = b[i + 8:i + 8 + size]
            durs.append(pl[12] | (pl[13] << 8) | (pl[14] << 16))
        i += 8 + size + (size & 1)
    return durs


total_before = total_after = 0
for path in sorted(glob.glob(os.path.join(MDIR, "*.webp"))):
    name = os.path.basename(path)
    im = Image.open(path)
    if im.size != SRC_SIZE:
        print(f"{name:<34} skip ({im.size[0]}x{im.size[1]})")
        continue
    frames = [f.convert("RGBA") for f in ImageSequence.Iterator(im)]
    durs, loop = read_durations(path), im.info.get("loop", 0)
    assert len(durs) == len(frames), f"{name}: {len(durs)} durations for {len(frames)} frames"
    small = [f.convert("RGBa").resize(OUT_SIZE, Image.LANCZOS).convert("RGBA") for f in frames]
    tmp = path + ".tmp"
    small[0].save(tmp, format="WEBP", save_all=True, append_images=small[1:], duration=durs, loop=loop,
                  quality=QUALITY, alpha_quality=ALPHA_QUALITY, method=6)
    check = Image.open(tmp)
    ok = (check.size == OUT_SIZE and check.n_frames == len(frames) and read_durations(tmp) == durs
          and check.info.get("loop", 0) == loop)
    check.close()
    if not ok:
        os.remove(tmp)
        raise SystemExit(f"{name}: round-trip check failed, original kept")
    before, after = os.path.getsize(path), os.path.getsize(tmp)
    im.close()
    os.replace(tmp, path)
    total_before += before
    total_after += after
    print(f"{name:<34} {before/1024:6.0f}KB -> {after/1024:5.0f}KB  ({len(frames)} frames, loop={loop})", flush=True)

if total_before:
    print(f"TOTAL {total_before/1048576:.2f}MB -> {total_after/1048576:.2f}MB ({100 - 100*total_after/total_before:.0f}% smaller)")
