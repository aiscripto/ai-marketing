#!/usr/bin/env python3
"""Generate an energetic, royalty-free corporate-tech music bed and UI sound effects.

Everything is synthesized from scratch with numpy, so there is no licensing risk.
To use a licensed track instead, pass it to assemble.py with --music path/to/track.mp3.

Usage:
  python demo/scripts/music.py --seconds 200          -> demo/output/audio/music.wav
                                                         demo/output/audio/sfx_*.wav
"""
import argparse
import os

import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter, sosfilt

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(7)

BPM = 124
BEAT = 60 / BPM
BAR = BEAT * 4
# A minor -> F -> C -> G (vi–IV–I–V): bright, uplifting, "tech launch" feel.
PROGRESSION = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
BASS_ROOTS = [45, 41, 48, 43]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def t(seconds):
    return np.arange(int(seconds * SR)) / SR


def lowpass(x, cutoff, order=2):
    return sosfilt(butter(order, min(cutoff, SR / 2 - 100), 'low', fs=SR, output='sos'), x)


def highpass(x, cutoff, order=2):
    return sosfilt(butter(order, cutoff, 'high', fs=SR, output='sos'), x)


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)


def saw(freq, seconds, detune=0.0):
    ph = (t(seconds) * freq * (1 + detune)) % 1.0
    return 2 * ph - 1


def adsr(n, a=0.005, d=0.1, s=0.6, r=0.05):
    env = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na, nd = min(na, n), min(nd, max(0, n - na))
    env[:na] = np.linspace(0, 1, na)
    env[na:na + nd] = np.linspace(1, s, nd)
    if nr and n > nr:
        env[-nr:] *= np.linspace(1, 0, nr)
    return env


def add(buf, sig, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i]


# ---------- instruments ----------
def kick():
    n = t(0.42)
    pitch = 48 + 110 * np.exp(-n * 32)
    body = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-n * 7.5)
    click = highpass(rng.standard_normal(len(n)), 3000) * np.exp(-n * 300) * 0.25
    return np.tanh((body + click) * 1.6) * 0.9


def clap():
    n = t(0.3)
    noise = bandpass(rng.standard_normal(len(n)), 900, 4200)
    env = np.zeros(len(n))
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR)
        env[i:] += np.exp(-(n[: len(n) - i]) * (90 if k < 2 else 16)) * (0.7 if k < 2 else 1)
    return noise * env * 0.55


def hat(open_=False):
    n = t(0.25 if open_ else 0.06)
    return highpass(rng.standard_normal(len(n)), 7500) * np.exp(-n * (14 if open_ else 70)) * (0.22 if open_ else 0.16)


def supersaw(notes, seconds, cutoff):
    out = np.zeros(int(seconds * SR))
    for m in notes:
        for dt in (-0.011, -0.005, 0, 0.005, 0.011):
            out += saw(hz(m), seconds, dt)
    out = lowpass(out / (len(notes) * 5), cutoff)
    return out


def pluck(midi, seconds=0.28):
    n = t(seconds)
    sig = (saw(hz(midi), seconds) * 0.6 + np.sign(np.sin(2 * np.pi * hz(midi + 12) * n)) * 0.25)
    sig = lowpass(sig, 5200) * np.exp(-n * 13)
    return sig * 0.32


def bass(midi, seconds):
    n = t(seconds)
    sig = saw(hz(midi), seconds) * 0.6 + np.sin(2 * np.pi * hz(midi) * n) * 0.8
    return np.tanh(lowpass(sig, 420) * 1.5) * adsr(len(n), 0.004, 0.08, 0.7, 0.03) * 0.42


def pump_env(seconds):
    """Sidechain 'pump' that ducks pads and bass on every kick: the classic energetic EDM feel."""
    n = t(seconds)
    phase = (n % BEAT) / BEAT
    return 0.35 + 0.65 * np.clip(phase / 0.45, 0, 1) ** 0.6


def riser(seconds):
    n = t(seconds)
    noise = rng.standard_normal(len(n))
    out = np.zeros(len(n))
    steps = 24
    for k in range(steps):
        a, b = k * len(n) // steps, (k + 1) * len(n) // steps
        lo = 300 + 6000 * (k / steps) ** 2
        out[a:b] = bandpass(noise[a:b], lo, lo * 1.8)
    return out * np.linspace(0, 1, len(n)) ** 2 * 0.35


def impact():
    n = t(2.2)
    boom = np.sin(2 * np.pi * np.cumsum(40 + 60 * np.exp(-n * 6)) / SR) * np.exp(-n * 2.2)
    crash = highpass(rng.standard_normal(len(n)), 4000) * np.exp(-n * 2.5) * 0.18
    return np.tanh((boom + crash) * 1.3) * 0.8


# ---------- arrangement ----------
def render(seconds):
    bars = int(np.ceil(seconds / BAR)) + 1
    total = bars * BAR + 3
    drums = np.zeros(int(total * SR))
    music = np.zeros(int(total * SR))
    bassline = np.zeros(int(total * SR))
    K, C, H, HO = kick(), clap(), hat(), hat(True)

    for b in range(bars):
        start = b * BAR
        chord = PROGRESSION[b % 4]
        root = BASS_ROOTS[b % 4]
        section = (b // 8) % 4           # every 8 bars the energy shifts a little
        breakdown = b % 16 in (14,)      # one lighter bar every 16 for movement
        intro = b < 1
        for beat in range(4):
            bt = start + beat * BEAT
            if not breakdown:
                add(drums, K, bt)
            if beat in (1, 3) and not intro:
                add(drums, C, bt)
            add(drums, HO if section in (1, 3) and not intro else H, bt + BEAT / 2)
            for s in (0.25, 0.75):
                add(drums, H * 0.5, bt + BEAT * s)
            # Bass: driving offbeat 8ths, octave jump on the last beat
            if not intro:
                add(bassline, bass(root + (12 if beat == 3 else 0), BEAT / 2 * 0.9), bt + BEAT / 2)
                add(bassline, bass(root, BEAT / 2 * 0.8), bt)
        # Pad: bright supersaw chord, filter opens over the first bars
        cutoff = 1400 + min(b, 6) * 650 + (900 if section in (1, 3) else 0)
        add(music, supersaw(chord, BAR, cutoff) * 0.5, start)
        # Arp: 16th-note pluck pattern over chord tones, always on for energy
        pattern = [0, 1, 2, 1, 2, 0, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1]
        for k, idx in enumerate(pattern):
            note = chord[idx] + 12 + (12 if section == 2 and k % 4 == 0 else 0)
            add(music, pluck(note), start + k * BEAT / 4)

    n = len(music)
    pump = np.tile(pump_env(BEAT), int(np.ceil(n / int(BEAT * SR))) + 1)[:n]
    music *= pump
    bassline *= pump
    # Simple stereo: delay on music for width
    d = int(0.012 * SR)
    left = drums + bassline + music
    right = drums + bassline + np.concatenate([np.zeros(d), music[:-d]])
    # Opening impact + riser so the first second grabs attention
    hit = impact()
    left[: len(hit)] += hit * 0.7
    right[: len(hit)] += hit * 0.7
    mix = np.stack([left, right], axis=1)[: int(seconds * SR)]
    # Fade the last 2.5 s and finish with a final impact
    fade = int(2.5 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    mix = np.tanh(mix * 1.1)
    return mix / np.max(np.abs(mix)) * 0.89


def whoosh(seconds=0.6, rising=True):
    n = t(seconds)
    noise = rng.standard_normal(len(n))
    out = np.zeros(len(n))
    steps = 30
    for k in range(steps):
        a, b = k * len(n) // steps, (k + 1) * len(n) // steps
        x = k / steps if rising else 1 - k / steps
        lo = 250 + 5000 * x ** 1.5
        out[a:b] = bandpass(noise[a:b], lo, lo * 2.2)
    env = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 1.5
    return out * env * 0.8


def click_sfx():
    n = t(0.06)
    tick = np.sin(2 * np.pi * 2300 * n) * np.exp(-n * 160) * 0.6
    body = np.sin(2 * np.pi * 900 * n) * np.exp(-n * 90) * 0.4
    return tick + body


def pop_sfx():
    n = t(0.35)
    f = 660 + 440 * np.exp(-n * 30)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-n * 12) * 0.6
    sig += np.sin(2 * np.pi * 1320 * n) * np.exp(-n * 20) * 0.2
    return sig


def ding_sfx():
    n = t(1.2)
    sig = sum(np.sin(2 * np.pi * hz(m) * n) * a for m, a in ((84, 0.5), (88, 0.35), (91, 0.25)))
    return sig * np.exp(-n * 3.5) * 0.6


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--seconds', type=float, default=200)
    parser.add_argument('--out', default=os.path.join(ROOT, 'output', 'audio'))
    args = parser.parse_args()
    os.makedirs(args.out, exist_ok=True)
    sf.write(os.path.join(args.out, 'music.wav'), render(args.seconds), SR)
    norm = lambda x: x / np.max(np.abs(x)) * 0.8
    sf.write(os.path.join(args.out, 'sfx_whoosh.wav'), norm(whoosh()), SR)
    sf.write(os.path.join(args.out, 'sfx_click.wav'), norm(click_sfx()), SR)
    sf.write(os.path.join(args.out, 'sfx_pop.wav'), norm(pop_sfx()), SR)
    sf.write(os.path.join(args.out, 'sfx_ding.wav'), norm(ding_sfx()), SR)
    sf.write(os.path.join(args.out, 'sfx_impact.wav'), norm(impact()), SR)
    sf.write(os.path.join(args.out, 'sfx_riser.wav'), norm(riser(1.6)), SR)
    print(f'Music bed ({args.seconds:.0f}s, {BPM} BPM) and sound effects written to {args.out}')


if __name__ == '__main__':
    main()
