import { Composition } from 'remotion'
import { CTA, FeatureCaption, Intro } from './Scenes'

const video = { fps: 30, width: 1920, height: 1080 }

export const Root = () => <>
  <Composition id="Intro" component={Intro} durationInFrames={30 * 13} {...video} />
  <Composition id="FeatureCaption" component={FeatureCaption} durationInFrames={30 * 5} {...video}
    defaultProps={{ title: 'Feature 1 · Five-agent website audit', subtitle: 'One click, five AI specialists' }} />
  <Composition id="CTA" component={CTA} durationInFrames={30 * 13} {...video}
    defaultProps={{ url: 'www.aiscripto.com' }} />
</>
