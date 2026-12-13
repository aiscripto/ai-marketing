#!/usr/bin/env python3
"""Merge the screen recording, narration, music bed, sound effects, and captions.

Inputs (produced by the other scripts):
  demo/output/raw/walkthrough.webm      record.mjs
  demo/output/timeline.json             record.mjs
  demo/output/voice/*.wav, timing.json  voiceover.py
  demo/output/audio/*.wav               music.py

Outputs:
  demo/output/ai-marketing-suite-demo.mp4    final 1920x1080 H.264 + AAC, -14 LUFS
  demo/output/ai-marketing-suite-demo.srt    captions as a separate file (for LinkedIn/YouTube upload)
  demo/output/mix.wav                         final audio mix

Usage: python demo/scripts/assemble.py [--music path/to/licensed-track.mp3] [--no-captions]
"""
import argparse
import json
import os
import subprocess
import tempfile

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'output')
SR = 44100

MUSIC_LEVEL = 0.42    # music level while nobody is speaking (energetic but not overpowering)
DUCK_LEVEL = 0.16     # music level under the voice
SFX_LEVEL = {'riser': 0.35, 'click': 0.35, 'whoosh': 0.45, 'pop': 0.35, 'ding': 0.4, 'impact': 0.55}


def load(path, channels=2):
    audio, sr = sf.read(path, dtype='float32', always_2d=True)
    if sr != SR:
        audio = resample_poly(audio, SR, sr, axis=0).astype(np.float32)
    if audio.shape[1] == 1 and channels == 2:
        audio = np.repeat(audio, 2, axis=1)
    return audio


def place(buf, clip, at, gain=1.0):
    i = int(round(at * SR))
    if i < 0:
        clip, i = clip[-i:], 0
    j = min(len(buf), i + len(clip))
    if j > i:
        buf[i:j] += clip[: j - i] * gain


def envelope(signal, attack=0.06, release=0.45):
    """Smoothed voice-activity envelope (0..1) used to duck the music."""
    level = np.abs(signal).max(axis=1)
    active = (level > 0.02).astype(np.float32)
    out = np.zeros_like(active)
    a, r = 1 / (attack * SR), 1 / (release * SR)
    v = 0.0
    # vectorizing a one-pole follower is awkward; process in 10 ms blocks instead
    block = int(SR * 0.01)
    for k in range(0, len(active), block):
        target = active[k:k + block].max()
        step = a if target > v else r
        v = v + (target - v) * min(1.0, step * block)
        out[k:k + block] = v
    return out


def chunk_caption(text, limit=50):
    """Split a sentence into balanced lines, then group them two lines per caption."""
    words = text.split()
    count = max(1, -(-len(text) // limit))
    target = len(text) / count
    lines, cur = [], ''
    for w in words:
        if cur and len(cur) + len(w) + 1 > target + 6 and len(lines) < count - 1:
            lines.append(cur)
            cur = w
        else:
            cur = f'{cur} {w}'.strip()
    lines.append(cur)
    return ['\n'.join(lines[i:i + 2]) for i in range(0, len(lines), 2)]


def ts(seconds, ass=False):
    h, rem = divmod(max(0, seconds), 3600)
    m, s = divmod(rem, 60)
    if ass:
        return f'{int(h)}:{int(m):02d}:{s:05.2f}'
    return f'{int(h):02d}:{int(m):02d}:{int(s):02d},{int((s % 1) * 1000):03d}'


def captions(timeline, timing, offset):
    cues = []
    voice = {s['id']: s for s in timing['scenes']}
    for scene in timeline['scenes']:
        base = scene['start'] - offset + timeline['voiceDelay']
        for sentence in voice[scene['id']]['sentences']:
            parts = chunk_caption(sentence['text'])
            total = sum(len(p) for p in parts)
            t = base + sentence['start']
            span = sentence['end'] - sentence['start']
            for p in parts:
                d = span * len(p) / total
                cues.append((t, t + d, p))
                t += d
    return cues


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--music', help='Use a licensed music file instead of the generated bed')
    parser.add_argument('--no-captions', action='store_true')
    parser.add_argument('--out', default=os.path.join(OUT, 'ai-marketing-suite-demo.mp4'))
    args = parser.parse_args()

    timeline = json.load(open(os.path.join(OUT, 'timeline.json')))
    timing = json.load(open(os.path.join(OUT, 'voice', 'timing.json')))
    offset = timeline['scenes'][0]['start']          # trim the blank first frames
    length = timeline['total'] - offset
    n = int(length * SR)

    voice = np.zeros((n, 2), np.float32)
    for scene in timeline['scenes']:
        clip = load(os.path.join(OUT, 'voice', f"{scene['id']}.wav"))
        place(voice, clip, scene['start'] - offset + timeline['voiceDelay'])

    sfx = np.zeros((n, 2), np.float32)
    cache = {}
    for event in timeline['events']:
        kind = event['type']
        path = os.path.join(OUT, 'audio', f'sfx_{kind}.wav')
        if not os.path.exists(path):
            continue
        cache.setdefault(kind, load(path))
        place(sfx, cache[kind], event['t'] - offset, SFX_LEVEL.get(kind, 0.3))

    music = load(args.music) if args.music else load(os.path.join(OUT, 'audio', 'music.wav'))
    if len(music) < n:
        music = np.concatenate([music] * (n // len(music) + 1))
    music = music[:n].copy()
    fade = int(2.5 * SR)
    music[-fade:] *= np.linspace(1, 0, fade)[:, None]
    duck = envelope(voice)
    gain = MUSIC_LEVEL - (MUSIC_LEVEL - DUCK_LEVEL) * duck
    mix = voice * 1.0 + music * gain[:, None] + sfx
    mix = np.tanh(mix * 0.95) / np.tanh(0.95)    # soft limiter
    mix_path = os.path.join(OUT, 'mix.wav')
    sf.write(mix_path, mix, SR)

    cues = captions(timeline, timing, offset)
    srt_path = os.path.splitext(args.out)[0] + '.srt'
    with open(srt_path, 'w') as f:
        for i, (a, b, text) in enumerate(cues, 1):
            f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{text}\n\n')

    vf = 'fps=30,format=yuv420p'
    tmp = tempfile.mkdtemp()
    if not args.no_captions:
        ass_path = os.path.join(tmp, 'captions.ass')
        with open(ass_path, 'w') as f:
            f.write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 2\n\n'
                    '[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
                    'Style: Cap,Inter,42,&H00FFFFFF,&H00FFFFFF,&H50170F2B,&H50170F2B,1,0,0,0,100,100,0,0,3,14,0,2,80,80,46,1\n\n'
                    '[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
            for a, b, text in cues:
                f.write(f'Dialogue: 0,{ts(a, True)},{ts(b, True)},Cap,,0,0,0,,{{\\fad(120,120)}}{text.replace(chr(10), chr(92) + "N")}\n')
        vf += f",ass='{ass_path}'"

    cmd = ['ffmpeg', '-y', '-v', 'error', '-ss', f'{offset:.3f}', '-i', os.path.join(OUT, 'raw', 'walkthrough.webm'),
           '-i', mix_path, '-t', f'{length:.3f}', '-map', '0:v', '-map', '1:a',
           '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-movflags', '+faststart',
           '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', args.out]
    subprocess.run(cmd, check=True)

    # Embed thumbnail #1 as the cover art players and file browsers show before playback.
    cover = os.path.join(OUT, 'thumbnails', 'thumbnail-1-1280x720.png')
    if os.path.exists(cover):
        tmp_out = args.out + '.tmp.mp4'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', args.out, '-i', cover, '-map', '0', '-map', '1',
                        '-c', 'copy', '-c:v:1', 'png', '-disposition:v:1', 'attached_pic', '-movflags', '+faststart', tmp_out], check=True)
        os.replace(tmp_out, args.out)
    print(f'\nFinal video: {args.out} ({length:.1f}s)\nCaptions:    {srt_path}')


if __name__ == '__main__':
    main()
