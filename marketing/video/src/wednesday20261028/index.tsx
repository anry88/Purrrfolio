import '../index.css';
import {Composition,registerRoot} from 'remotion';
import {CampToWorldVideo,CampThumbnailMap,CampThumbnailChoice} from './CampToWorld';
const Root:React.FC=()=> <><Composition id="CampToWorld20261028" component={CampToWorldVideo} durationInFrames={780} fps={30} width={1080} height={1920}/><Composition id="CampThumbnailMap" component={CampThumbnailMap} durationInFrames={1} fps={30} width={1080} height={1920}/><Composition id="CampThumbnailChoice" component={CampThumbnailChoice} durationInFrames={1} fps={30} width={1080} height={1920}/></>;
registerRoot(Root);
