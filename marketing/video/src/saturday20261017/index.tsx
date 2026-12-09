import "../index.css";
import {Composition, registerRoot} from "remotion";
import {PumpkinChapters, PumpkinThumbnailDiptych, PumpkinThumbnailLantern} from "./PumpkinChapters";
const Root: React.FC = () => <><Composition id="PumpkinChapters20261017" component={PumpkinChapters} durationInFrames={1200} fps={30} width={1080} height={1920}/><Composition id="PumpkinThumbnailDiptych" component={PumpkinThumbnailDiptych} durationInFrames={1} fps={30} width={1080} height={1920}/><Composition id="PumpkinThumbnailLantern" component={PumpkinThumbnailLantern} durationInFrames={1} fps={30} width={1080} height={1920}/></>;
registerRoot(Root);
