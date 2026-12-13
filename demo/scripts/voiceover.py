#!/usr/bin/env python3
"""Generate the narration with Kokoro (open-source, runs locally, no API credits).

Reads demo/narration/scenes.json and writes, per scene:
  demo/output/voice/<scene>.wav     24 kHz mono narration
  demo/output/voice/timing.json     scene durations + per-sentence caption timings

Usage:
  python demo/scripts/voiceover.py [--voice af_heart] [--speed 1.0] [--models demo/models]

Voices: af_heart (warm, default), af_bella (bright, confident), af_nicole, af_sarah, af_nova.
A blend like "af_heart:0.7,af_bella:0.3" mixes two voices.
"""
import argparse
import json
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SENTENCE_GAP = 0.32   # seconds of breath between sentences
TAIL = 0.15           # trailing silence per scene


def resolve_voice(kokoro: Kokoro, spec: str):
    if ':' not in spec and ',' not in spec:
        return spec
    parts = [p.split(':') for p in spec.split(',')]
    total = sum(float(w) for _, w in parts)
    return sum(kokoro.get_voice_style(name.strip()) * (float(w) / total) for name, w in parts).astype(np.float32)


def soften(audio: np.ndarray, sr: int) -> np.ndarray:
    """5 ms fades remove clicks at sentence joins."""
    n = int(sr * 0.005)
    if len(audio) > 2 * n:
        ramp = np.linspace(0, 1, n, dtype=np.float32)
        audio[:n] *= ramp
        audio[-n:] *= ramp[::-1]
    return audio


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--scenes', default=os.path.join(ROOT, 'narration', 'scenes.json'))
    parser.add_argument('--models', default=os.environ.get('KOKORO_MODELS', os.path.join(ROOT, 'models')))
    parser.add_argument('--voice', default=None, help='Override the voice in scenes.json')
    parser.add_argument('--speed', type=float, default=None)
    parser.add_argument('--out', default=os.path.join(ROOT, 'output', 'voice'))
    args = parser.parse_args()

    model = os.path.join(args.models, 'kokoro-v1.0.onnx')
    voices = os.path.join(args.models, 'voices-v1.0.bin')
    if not (os.path.exists(model) and os.path.exists(voices)):
        sys.exit(f'Kokoro model files not found in {args.models}. Run: bash demo/scripts/setup.sh')

    config = json.load(open(args.scenes))
    kokoro = Kokoro(model, voices)
    voice = resolve_voice(kokoro, args.voice or config.get('voice', 'af_heart'))
    speed = args.speed or config.get('speed', 1.0)
    os.makedirs(args.out, exist_ok=True)

    timing = {'sampleRate': 24000, 'scenes': []}
    for scene in config['scenes']:
        say = scene.get('say', {})
        captions = scene.get('captions', {})
        chunks, sentences, cursor = [], [], 0.0
        sr = 24000
        for i, text in enumerate(scene['voiceover']):
            audio, sr = kokoro.create(say.get(text, text), voice=voice, speed=speed, lang='en-us')
            audio = soften(audio.astype(np.float32), sr)
            duration = len(audio) / sr
            sentences.append({'text': captions.get(text, text), 'start': round(cursor, 3), 'end': round(cursor + duration, 3)})
            chunks.append(audio)
            cursor += duration
            gap = SENTENCE_GAP if i < len(scene['voiceover']) - 1 else TAIL
            chunks.append(np.zeros(int(sr * gap), dtype=np.float32))
            cursor += gap
        if not chunks:  # silent scene (e.g. the logo opening): just hold for its duration
            chunks.append(np.zeros(int(sr * scene.get('duration', 3.0)), dtype=np.float32))
        wav = np.concatenate(chunks)
        peak = float(np.max(np.abs(wav))) or 1.0
        wav = wav / peak * 0.89  # about -1 dBFS peak
        path = os.path.join(args.out, f"{scene['id']}.wav")
        sf.write(path, wav, sr)
        timing['scenes'].append({'id': scene['id'], 'duration': round(len(wav) / sr, 3), 'sentences': sentences})
        print(f"  {scene['id']:<12} {len(wav) / sr:5.1f}s  {path}")

    json.dump(timing, open(os.path.join(args.out, 'timing.json'), 'w'), indent=2)
    total = sum(s['duration'] for s in timing['scenes'])
    print(f'Narration total: {total:.1f}s across {len(timing["scenes"])} scenes')


if __name__ == '__main__':
    main()
