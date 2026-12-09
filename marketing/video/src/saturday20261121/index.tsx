import '../index.css';
import {Composition, registerRoot} from 'remotion';
import {OctopusPuzzleVideo, OctopusThumbnailClose, OctopusThumbnailPoster} from './OctopusPuzzle';

const Root: React.FC = () => <>
  <Composition id="OctopusPuzzle20261121" component={OctopusPuzzleVideo} durationInFrames={960} fps={30} width={1080} height={1920}/>
  <Composition id="OctopusThumbnailClose20261121" component={OctopusThumbnailClose} durationInFrames={1} fps={30} width={1080} height={1920}/>
  <Composition id="OctopusThumbnailPoster20261121" component={OctopusThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920}/>
</>;
registerRoot(Root);
