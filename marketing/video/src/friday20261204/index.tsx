import { Composition, registerRoot } from "remotion";
import { BoxieShort, CloseupThumbnail, PosterThumbnail } from "./BoxieShort";

const portrait = { width: 1080, height: 1920, fps: 30 };

const Root: React.FC = () => (
  <>
    <Composition id="BoxieShort" component={BoxieShort} durationInFrames={660} {...portrait} />
    <Composition id="BoxieCloseup" component={CloseupThumbnail} durationInFrames={1} {...portrait} />
    <Composition id="BoxiePoster" component={PosterThumbnail} durationInFrames={1} {...portrait} />
  </>
);

registerRoot(Root);
