import "../index.css";
import {Composition, registerRoot} from "remotion";
import {SockThiefVideo, SockThiefThumbnailClose, SockThiefThumbnailPoster} from "./SockThief";
const Root: React.FC = () => <><Composition id="SockThief20261024" component={SockThiefVideo} durationInFrames={900} fps={30} width={1080} height={1920}/><Composition id="SockThiefThumbnailClose" component={SockThiefThumbnailClose} durationInFrames={1} fps={30} width={1080} height={1920}/><Composition id="SockThiefThumbnailPoster" component={SockThiefThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920}/></>;
registerRoot(Root);
