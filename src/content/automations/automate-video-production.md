---
number: 2
title: "How to automate video production"
description: "Turn a script and a voice recording into a finished video with captions. This guide covers every step, with free tools and code you can copy."
cover: "Automate your video production"
date: 2026-12-19
tool: Python and FFmpeg
pattern: split
related:
  - https://dagaledattatray.github.io/python.html
  - https://www.youtube.com/watch?v=33llzc9MS_0
needs: "A computer, a microphone and some comfort with running commands."
steps:
  - ["Write it in scenes", "One idea in each"]
  - ["Record the voice", "One file per scene"]
  - ["Build the video", "The computer does this"]
  - ["Check and publish", "You watch it first"]
code: make_video.py
---

Making a video has two kinds of work. Some of it needs you: choosing the idea, writing the script and deciding whether the result is good. The rest is repetitive: lining up pictures with the voice, adding captions, fixing the volume and exporting.

This guide automates the second kind. Here's a 25-second video made by the script on this page. The clip has no sound here, but the pictures are timed to a voice recording.

<video controls muted playsinline preload="none" poster="/automation/video-demo.jpg" width="1280" height="720" aria-label="A 25-second sample video about inflation, made by the script on this page. It has four scenes with large white text."><source src="/automation/video-demo.mp4" type="video/mp4"></video>

## Decide what to automate

| Job | Who should do it | Why |
| --- | --- | --- |
| Choosing the topic | You | It decides whether anyone cares |
| Research and facts | You | A tool can help you search, but mistakes carry your name |
| Writing the script | You, with help | AI can give you a rough draft to rewrite |
| Cutting silences | Computer | Simple rule, boring to do by hand |
| Matching pictures to the voice | Computer | It only needs the length of each recording |
| Captions | Computer, then you | Names and numbers often need fixing |
| Volume and export settings | Computer | They should be the same every time |
| Final watch | You | Only a person notices that something feels wrong |

If you've never made a video by hand, make two or three first. You need to know the steps before you can hand them over.

## Set up one folder per video

Every video gets its own folder with the same layout. The code can then find everything without asking you.

```text
my-video/
  script.txt       what you say, scene by scene
  voice/01.wav     the recording for scene 1
  voice/02.wav     the recording for scene 2
  images/01.jpg    a background picture (optional)
  make_video.py    the code from this page
```

You need three free tools: [Python](https://www.python.org/downloads/), [FFmpeg](https://ffmpeg.org/download.html) and a drawing library called Pillow. Once Python and FFmpeg are installed, add Pillow:

```bash
python3 -m pip install pillow
```

## Write the script in scenes

A scene is one idea with one picture. Leave an empty line between scenes. The first line appears on the screen, and the rest is what you say.

```text
Why does money buy less every year?
Prices rise a little each year. That is called inflation,
and it slowly shrinks what your money can buy.

100 today, 106 next year
Say prices rise six percent a year. A basket that costs one
hundred rupees today costs one hundred and six next year.
```

Three habits make this work better:

- **Keep the screen text short.** Aim for seven words or fewer. People can't read a paragraph and listen at the same time.
- **Write numbers the way you say them.** Use "six percent" in the spoken part and "6%" on the screen.
- **Read it aloud once.** If you run out of breath, cut the sentence in two.

Scenes also make fixes cheap. If one fact is wrong, you record one scene again instead of the whole video.

## Record the voice

Record each scene as its own file: `01.wav`, `02.wav` and so on. A quiet room matters more than an expensive microphone. [OBS Studio](https://obsproject.com) is free if you also want to record your screen.

**If you recorded your screen or your face,** Auto-Editor can cut the silent parts. This keeps a fifth of a second around each cut so it doesn't feel rushed:

```bash
auto-editor recording.mp4 --margin 0.2sec
```

**If you use an AI voice,** check two things first. The tool and the voice can have different licences, so a free tool doesn't mean every voice is free for commercial use. Piper keeps [a list of voices trained on recordings that allow it](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md). And never copy a real person's voice without their permission.

## Make the pictures

The script on this page draws a plain title card for each scene. It's a starting point. Replace the `draw` function when you outgrow it:

- **Photos or screenshots:** put `01.jpg`, `02.jpg` and so on in the `images` folder. They should be 16:9, or they'll look stretched. The code darkens them so the words stay readable.
- **Maths and moving diagrams:** use [Manim](https://github.com/ManimCommunity/manim).
- **Animated text and charts with web code:** use [Remotion](https://github.com/remotion-dev/remotion) or [Motion Canvas](https://github.com/motion-canvas/motion-canvas).

Use only pictures and music you made, bought or have a licence for. Finding something on a search page doesn't make it free to use.

## Build the video

Open a terminal in your video's folder and run this. On Windows, use `py` instead of `python3`.

```bash
python3 make_video.py
```

For each scene, [the code](#code) does this:

1. **Measures the recording.** The picture stays up for that long, plus half a second to breathe.
2. **Draws the picture** at 1920 × 1080 pixels.
3. **Evens out the volume,** so one scene isn't louder than the next.
4. **Makes a short clip** from the picture and the sound. It works on four scenes at a time.

Then it joins the clips, writes the captions and checks that the finished video is as long as its scenes. If a recording is missing, it stops and tells you which one.

You get two files: `video.mp4` and `video.srt`. The video uses the format [YouTube recommends](https://support.google.com/youtube/answer/1722171), which is H.264 video with AAC sound at 48 kHz.

## Get the captions right

The script already knows the words, so it doesn't need to listen to them. It shares each scene's time between its captions by counting words. That's close enough for short scenes, but a caption can appear a little early or late.

For tighter timing, [Whisper](https://github.com/openai/whisper) listens to the video and writes captions from what it hears:

```bash
whisper video.mp4 --model turbo --output_format srt
```

It needs about 6 GB of graphics memory at that size. Use `--model small` on a lighter computer. Check the names and numbers afterwards, because those are easy to mishear.

## Check it before anyone else sees it

Watch the whole video once at normal speed. Then go through this list:

- Every number matches its source.
- Names are spelled correctly on the screen and in the captions.
- The voice is clear on phone speakers.
- The text is readable on a phone.
- The first ten seconds say what the viewer will get.
- The thumbnail and title promise only what the video gives.

Don't automate this step. One wrong number can cost you more trust than ten videos earn.

## Upload and schedule it

For one or two videos a week, upload by hand in YouTube Studio. It takes a few minutes and gives you one last look.

If you publish a lot, YouTube has an official way to upload with code, and [a sample script](https://github.com/youtube/api-samples/blob/master/python/upload_video.py) to start from. Three things to know:

- **Set the video to private yourself.** If your code doesn't say, [YouTube's default is public](https://developers.google.com/youtube/v3/docs/videos/insert).
- **To schedule a video,** keep it private and set `publishAt` to a future time. A time in the past [publishes it immediately](https://developers.google.com/youtube/v3/docs/videos).
- **Never share the login file.** Keep `client_secrets.json` and any saved tokens out of public folders and repositories.

Older tutorials say that videos uploaded by a new project are locked to private. [YouTube removed that rule in November 2026](https://developers.google.com/youtube/v3/revision_history).

## Stay on the right side of YouTube's rules

Automation is allowed. Making the same video again and again isn't a good idea. YouTube's [rules for earning money](https://support.google.com/youtube/answer/1311392) exclude mass-produced content, including slideshows and templated videos with little story or value.

Using the same intro and format is fine when each video has its own idea. A simple test is to play two of your videos side by side. If only the names and numbers changed, rework them.

YouTube also asks you to [disclose realistic AI content](https://support.google.com/youtube/answer/14328491). That includes making a real person appear to say something they didn't, or showing a realistic event that never happened. You don't need to disclose AI help with ideas, scripts or captions. The rules change, so read that page before you publish.

## Public projects worth knowing

All of these are free to download. Licences were checked in December 2026.

| Project | Use it for | Licence |
| --- | --- | --- |
| [FFmpeg](https://github.com/FFmpeg/FFmpeg) | Joining, cutting and converting video | LGPL, some parts GPL |
| [Auto-Editor](https://github.com/WyattBlue/auto-editor) | Cutting silences | Public domain |
| [Whisper](https://github.com/openai/whisper) | Captions from speech | MIT |
| [whisper.cpp](https://github.com/ggml-org/whisper.cpp) | Whisper on lighter computers | MIT |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | Whisper from Python, with more speed | MIT |
| [Piper](https://github.com/OHF-Voice/piper1-gpl) | AI voice on your own computer | GPL, voices vary |
| [Kokoro](https://github.com/hexgrad/kokoro) | AI voice, including Hindi | Apache 2.0 |
| [Manim](https://github.com/ManimCommunity/manim) | Maths and moving diagrams | MIT |
| [Remotion](https://github.com/remotion-dev/remotion) | Video from web code | Free for individuals and companies of up to 3 people |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | Animated explainers | MIT |
| [MoviePy](https://github.com/Zulko/moviepy) | Editing video with Python | MIT |
| [OBS Studio](https://github.com/obsproject/obs-studio) | Recording your screen | GPL |
| [YouTube API samples](https://github.com/youtube/api-samples) | Uploading with code | Check before reusing |

## What can go wrong

- **"ffmpeg: command not found" or a similar error.** FFmpeg isn't installed, or the terminal was open before you installed it. Open a new one and try again.
- **The wrong voice plays over a picture.** The file numbers don't match the order of scenes in `script.txt`.
- **Hindi or Marathi text shows as boxes.** The built-in font only has Latin letters. Set `FONT` near the top of the code to a font file for your language, then check that the letters join correctly.
- **A long title runs off the screen.** Shorten it, or make `size` smaller.
- **You automated too early.** If the format still changes with every video, keep working by hand until it settles.

## Start with one step this week

Don't build all of this at once. Pick the step you like least, automate it, and use it for three videos. Captions or cutting silences are good first choices. Then add the next one.
