// Brand-matched title cards for teams that prefer editing in Remotion.
// Same palette and copy as demo/studio/card.html.
import { AbsoluteFill, interpolate, spring, Sequence, useCurrentFrame, useVideoConfig } from 'remotion'
import type { CSSProperties, ReactNode } from 'react'

const brand = { ink: '#0E0B24', primary: '#633BFA', electric: '#7B35FF', lavender: '#C7A8FF', pink: '#E8B6FF', green: '#34D399' }
const font = "'Plus Jakarta Sans', Inter, sans-serif"
const gradientText: CSSProperties = { background: 'linear-gradient(92deg, #FFB4E6, #C7A8FF 60%, #8EC5FF)', WebkitBackgroundClip: 'text', color: 'transparent' }

function Background() {
  const frame = useCurrentFrame()
  const drift = Math.sin(frame / 90) * 80
  return <AbsoluteFill style={{ background: brand.ink, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', width: 1100, height: 1100, borderRadius: '50%', filter: 'blur(140px)', opacity: 0.55, background: brand.primary, left: -300 + drift, top: -400 }} />
    <div style={{ position: 'absolute', width: 1100, height: 1100, borderRadius: '50%', filter: 'blur(140px)', opacity: 0.55, background: brand.electric, right: -350 - drift, bottom: -500 }} />
  </AbsoluteFill>
}

function Reveal({ at = 0, children, style }: { at?: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - at, fps, config: { damping: 18, mass: 0.7 } })
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 10}px)`, ...style }}>{children}</div>
}

const center: CSSProperties = { justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: '#fff', fontFamily: font, gap: 36 }

export function Intro() {
  return <AbsoluteFill>
    <Background />
    <Sequence durationInFrames={30 * 9}>
      <AbsoluteFill style={center}>
        <Reveal><div style={{ fontSize: 110, fontWeight: 800, letterSpacing: '-0.035em' }}>AI Marketing Suite</div></Reveal>
        <Reveal at={12}><div style={{ fontSize: 26, letterSpacing: '0.22em', color: brand.lavender, fontWeight: 700 }}>BY AISCRIPTO</div></Reveal>
        <div style={{ display: 'flex', gap: 22 }}>
          {['Content', 'Conversion', 'Competitors', 'Technical SEO', 'Brand & Growth'].map((name, i) =>
            <Reveal key={name} at={90 + i * 4}><div style={{ padding: '20px 30px', borderRadius: 22, fontSize: 28, fontWeight: 700, background: 'rgb(255 255 255 / 8%)', border: '1px solid rgb(255 255 255 / 16%)' }}>● {name}</div></Reveal>)}
        </div>
      </AbsoluteFill>
    </Sequence>
    <Sequence from={30 * 9}>
      <AbsoluteFill style={center}>
        <Reveal><div style={{ fontSize: 110, fontWeight: 800 }}>In <span style={gradientText}>minutes,</span></div></Reveal>
        <Reveal at={10}><div style={{ fontSize: 110, fontWeight: 800, color: 'rgb(255 255 255 / 55%)', textDecoration: 'line-through' }}>not weeks.</div></Reveal>
      </AbsoluteFill>
    </Sequence>
  </AbsoluteFill>
}

/** Transparent lower-third callout. Render as ProRes 4444 and overlay it in any editor. */
export function FeatureCaption({ title, subtitle }: { title: string; subtitle: string }) {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()
  const enter = spring({ frame, fps, config: { damping: 16 } })
  const exit = interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return <AbsoluteFill>
    <div style={{ position: 'absolute', left: 44, bottom: 150, display: 'flex', borderRadius: 22, overflow: 'hidden', fontFamily: font, transform: `translateX(${(1 - enter + exit) * -120}%)` }}>
      <div style={{ width: 10, background: `linear-gradient(180deg, ${brand.pink}, ${brand.electric})` }} />
      <div style={{ padding: '20px 30px 20px 24px', background: 'rgb(23 21 43 / 92%)', color: '#fff' }}>
        <div style={{ fontSize: 30, fontWeight: 800 }}>{title}</div>
        <div style={{ fontSize: 20, fontWeight: 600, color: brand.lavender, marginTop: 4 }}>{subtitle}</div>
      </div>
    </div>
  </AbsoluteFill>
}

export function CTA({ url }: { url: string }) {
  const frame = useCurrentFrame()
  const pulse = 1 + Math.sin(frame / 8) * 0.03
  return <AbsoluteFill>
    <Background />
    <AbsoluteFill style={center}>
      <Reveal><div style={{ fontSize: 26, letterSpacing: '0.22em', color: brand.lavender, fontWeight: 700 }}>FREE · 15 MINUTES · NO OBLIGATION</div></Reveal>
      <Reveal at={8}><div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.08 }}>Book your free 15-minute<br /><span style={gradientText}>marketing audit call</span></div></Reveal>
      <Reveal at={20}><div style={{ transform: `scale(${pulse})`, fontSize: 44, fontWeight: 800, padding: '30px 64px', borderRadius: 80, background: 'linear-gradient(92deg, #7B35FF, #633BFA 50%, #C04CF0)', boxShadow: '0 20px 60px rgb(123 53 255 / 60%)' }}>Book my free call →</div></Reveal>
      <Reveal at={60}><div style={{ display: 'flex', gap: 40, fontSize: 30 }}>{['Live audit of your website', 'Your first 3 quick wins', 'No cost, no pressure'].map((p) => <span key={p}><span style={{ color: brand.green }}>✓</span> {p}</span>)}</div></Reveal>
      <Reveal at={150}><div style={{ fontSize: 64, fontWeight: 800 }}>{url}</div></Reveal>
    </AbsoluteFill>
  </AbsoluteFill>
}
