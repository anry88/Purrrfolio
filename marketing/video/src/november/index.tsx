import '../index.css';
import {Composition,registerRoot} from 'remotion';
import {NovemberRolloverVideo,ThumbnailSplit,ThumbnailWindow} from './NovemberRollover';
const Root:React.FC=()=> <><Composition id="NovemberRollover20261101" component={NovemberRolloverVideo} durationInFrames={1110} fps={30} width={1080} height={1920}/><Composition id="NovemberThumbnailSplit" component={ThumbnailSplit} durationInFrames={1} fps={30} width={1080} height={1920}/><Composition id="NovemberThumbnailWindow" component={ThumbnailWindow} durationInFrames={1} fps={30} width={1080} height={1920}/></>;
registerRoot(Root);
