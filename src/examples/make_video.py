import math
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SIZE, FPS = (1920, 1080), 30
FONT = None  # Or the path to a .ttf file, for example for Hindi or Marathi.
WORK = Path("work")


def ffmpeg(*args):
    cmd = ["ffmpeg", "-y", "-v", "error", *map(str, args)]
    subprocess.run(cmd, check=True)


def seconds(path):
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration",
           "-of", "csv=p=0", str(path)]
    done = subprocess.run(cmd, check=True, capture_output=True, text=True)
    return float(done.stdout)


def read_scenes():
    """One scene per paragraph: first line on screen, the rest spoken."""
    scenes = []
    text = Path("script.txt").read_text(encoding="utf-8").strip()
    for n, block in enumerate(re.split(r"\n\s*\n", text), 1):
        title, _, spoken = block.partition("\n")
        voice = Path(f"voice/{n:02}.wav")
        if not spoken.strip():
            raise SystemExit(f"Scene {n} has nothing to say.")
        if not voice.exists():
            raise SystemExit(f"Scene {n} has no recording: {voice}")
        # Half a second of quiet, rounded to a whole number of frames.
        frames = round((seconds(voice) + 0.5) * FPS)
        scenes.append({"n": n, "title": title.strip(), "voice": voice,
                       "spoken": " ".join(spoken.split()),
                       "length": frames / FPS})
    return scenes


def draw(scene, total):
    """Make the picture, on top of images/01.jpg if there is one."""
    photo = Path(f"images/{scene['n']:02}.jpg")
    if photo.exists():
        page = Image.open(photo).convert("RGB").resize(SIZE)
        page = Image.blend(page, Image.new("RGB", SIZE, "#121629"), 0.6)
    else:
        page = Image.new("RGB", SIZE, "#121629")
    pen = ImageDraw.Draw(page)
    size = 150
    font = (ImageFont.truetype(FONT, size) if FONT
            else ImageFont.load_default(size))

    lines = [""]
    for word in scene["title"].split():
        longer = f"{lines[-1]} {word}".strip()
        if lines[-1] and pen.textlength(longer, font=font) > 1600:
            lines.append(word)
        else:
            lines[-1] = longer
    pen.multiline_text((160, 520), "\n".join(lines), font=font,
                       fill="white", anchor="lm", spacing=30)
    # A bar along the bottom shows how far the video has got.
    done = 1920 * scene["n"] / total
    pen.rectangle((0, 1060, done, 1080), fill="#FFD43B")
    picture = WORK / f"{scene['n']:02}.png"
    page.save(picture)
    return picture


def make_clip(scene, total):
    clip = WORK / f"{scene['n']:02}.mov"
    ffmpeg("-loop", 1, "-framerate", FPS, "-i", draw(scene, total),
           "-i", scene["voice"], "-t", scene["length"],
           "-vf", "fade=in:d=0.3,format=yuv420p",
           # Make every scene equally loud.
           "-af", "loudnorm=I=-16:TP=-1.5,apad",
           "-c:v", "libx264", "-c:a", "pcm_s16le", "-ar", 48000, "-ac", 2,
           clip)
    return clip


def clock(t):
    ms = round(t * 1000)
    return (f"{ms // 3600000:02}:{ms // 60000 % 60:02}:"
            f"{ms // 1000 % 60:02},{ms % 1000:03}")


def captions(scenes):
    """Share each scene's time between its captions, by number of words."""
    out, start = [], 0.0
    for scene in scenes:
        words, at = scene["spoken"].split(), start
        count = math.ceil(len(words) / 8)  # At most 8 words each.
        for i in range(count):
            part = words[i * len(words) // count:
                         (i + 1) * len(words) // count]
            end = at + (scene["length"] - 0.5) * len(part) / len(words)
            out.append(f"{len(out) + 1}\n{clock(at)} --> {clock(end)}\n"
                       f"{' '.join(part)}\n")
            at = end
        start += scene["length"]
    Path("video.srt").write_text("\n".join(out), encoding="utf-8")


if __name__ == "__main__":
    WORK.mkdir(exist_ok=True)
    scenes = read_scenes()
    with ThreadPoolExecutor(4) as workers:
        clips = list(workers.map(
            lambda s: make_clip(s, len(scenes)), scenes))

    parts = WORK / "parts.txt"
    parts.write_text("".join(f"file '{c.name}'\n" for c in clips))
    ffmpeg("-f", "concat", "-i", parts, "-c:v", "copy", "-c:a", "aac",
           "-b:a", "192k", "-movflags", "+faststart", "video.mp4")
    captions(scenes)

    # The check: is the finished video as long as its scenes?
    want, got = sum(s["length"] for s in scenes), seconds("video.mp4")
    if abs(want - got) > 0.2:
        raise SystemExit(f"Expected {want:.1f} seconds but got {got:.1f}.")
    print(f"Done: {len(scenes)} scenes, {got:.1f} seconds, video.mp4")
