import '../index.css';
import {Composition,registerRoot} from 'remotion';
import {BoxOrDreamVideo,ThumbnailSplit,ThumbnailBox} from './BoxOrDream';
const Root:React.FC=()=> <><Composition id="BoxOrDream20261104" component={BoxOrDreamVideo} durationInFrames={900} fps={30} width={1080} height={1920}/><Composition id="BoxOrDreamThumbnailSplit" component={ThumbnailSplit} durationInFrames={1} fps={30} width={1080} height={1920}/><Composition id="BoxOrDreamThumbnailBox" component={ThumbnailBox} durationInFrames={1} fps={30} width={1080} height={1920}/></>;
registerRoot(Root);
