import '../index.css';
import {Composition, registerRoot} from 'remotion';
import {TreasureMystery, TreasureThumbnailClue, TreasureThumbnailPoster} from './TreasureMystery';

const Root: React.FC = () => <>
  <Composition id="TreasureMystery20261113" component={TreasureMystery} durationInFrames={810} fps={30} width={1080} height={1920}/>
  <Composition id="TreasureThumbnailClue" component={TreasureThumbnailClue} durationInFrames={1} fps={30} width={1080} height={1920}/>
  <Composition id="TreasureThumbnailPoster" component={TreasureThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920}/>
</>;
registerRoot(Root);
