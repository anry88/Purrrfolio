import '../index.css';
import {Composition,registerRoot} from 'remotion';
import {TinyGardenerVideo,ThumbnailWorker,ThumbnailTeam} from './TinyGardener';
const Root:React.FC=()=> <><Composition id="TinyGardener20261102" component={TinyGardenerVideo} durationInFrames={750} fps={30} width={1080} height={1920}/><Composition id="TinyGardenerThumbnailWorker" component={ThumbnailWorker} durationInFrames={1} fps={30} width={1080} height={1920}/><Composition id="TinyGardenerThumbnailTeam" component={ThumbnailTeam} durationInFrames={1} fps={30} width={1080} height={1920}/></>;
registerRoot(Root);
