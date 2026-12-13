#!/usr/bin/env python3
"""Social media cuts of the finished demo (run after assemble.py and covers.mjs).

output/social/
  demo-full-9x16.mp4    full video on the branded vertical frame (TikTok, Instagram Reels, Threads, Pinterest)
  teaser-16x9.mp4       ~60 s cut: opening, hook, live audit, scorecard, CTA (X free accounts, LinkedIn, Facebook)
  teaser-9x16.mp4       same cut, vertical (YouTube Shorts, Facebook Reels, Instagram Stories)
"""
import json, os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'output')
SRC = os.path.join(OUT, 'ai-marketing-suite-demo.mp4')
FRAME = os.path.join(OUT, 'thumbs', 'frame-9x16.png')
DST = os.path.join(OUT, 'social'); os.makedirs(DST, exist_ok=True)
TEASER = ['open', 'hook', 'live-audit', 'scorecard', 'cta']
ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '30',
       '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart']

def run(cmd): subprocess.run(['ffmpeg', '-y', '-v', 'error', *cmd], check=True)

def vertical(src, dst):
    run(['-loop', '1', '-i', FRAME, '-i', src, '-filter_complex',
         '[1:v]scale=1080:608:flags=lanczos[v];[0:v][v]overlay=0:640:shortest=1,format=yuv420p[o]',
         '-map', '[o]', '-map', '1:a', *ENC, dst])

timeline = json.load(open(os.path.join(OUT, 'timeline.json')))
offset = timeline['scenes'][0]['start']
scenes = {s['id']: s for s in timeline['scenes']}

# Teaser: each scene cut from the finished video, with 0.25 s audio fades at the joins
parts, filters = [], []
for i, sid in enumerate(TEASER):
    a, b = scenes[sid]['start'] - offset, scenes[sid]['end'] - offset
    if sid == 'open': a = 0
    d = b - a
    parts += ['-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', SRC]
    filters.append(f'[{i}:v]setpts=PTS-STARTPTS[v{i}];[{i}:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.25,afade=t=out:st={d-0.25:.3f}:d=0.25[a{i}]')
concat = ''.join(f'[v{i}][a{i}]' for i in range(len(TEASER))) + f'concat=n={len(TEASER)}:v=1:a=1[v][a]'
teaser = os.path.join(DST, 'teaser-16x9.mp4')
run([*parts, '-filter_complex', ';'.join(filters) + ';' + concat, '-map', '[v]', '-map', '[a]', *ENC, teaser])
vertical(teaser, os.path.join(DST, 'teaser-9x16.mp4'))
vertical(SRC, os.path.join(DST, 'demo-full-9x16.mp4'))
print('Social cuts written to', DST)
