# Optional Remotion project

Brand-matched versions of the intro, feature callout (transparent lower third), and CTA card, written as React components. The main pipeline (`scripts/make-video.sh`) doesn't need this; use it if you'd rather edit motion graphics in code or drop the cards into a video editor.

```sh
cd demo/remotion
npm install
npm run studio            # live preview and timeline at http://localhost:3000
npm run render:intro      # out/intro.mp4
npm run render:cta        # out/cta.mp4
npm run render:caption    # out/feature-caption.mov (ProRes 4444 with alpha, for overlays)
```

Change copy through `defaultProps` in `src/Root.tsx`, or in the Studio's props panel. Remotion is free for individuals and small companies; larger companies need a company license (see remotion.dev/license).
