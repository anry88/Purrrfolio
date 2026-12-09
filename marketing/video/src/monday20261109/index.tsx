import '../index.css';
import {Composition, registerRoot} from 'remotion';
import {CookieInspectorVideo, CookieThumbnailEvidence, CookieThumbnailCard} from './CookieInspector';

const Root: React.FC = () => <>
  <Composition id="CookieInspector20261109" component={CookieInspectorVideo} durationInFrames={810} fps={30} width={1080} height={1920}/>
  <Composition id="CookieThumbnailEvidence" component={CookieThumbnailEvidence} durationInFrames={1} fps={30} width={1080} height={1920}/>
  <Composition id="CookieThumbnailCard" component={CookieThumbnailCard} durationInFrames={1} fps={30} width={1080} height={1920}/>
</>;
registerRoot(Root);
