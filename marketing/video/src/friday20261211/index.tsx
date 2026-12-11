import { Composition, registerRoot } from "remotion";
import { GateThumbnail, PilotThumbnail, SeaplaneShort } from "./SeaplaneShort";

const portrait = { width: 1080, height: 1920, fps: 30 };
const Root: React.FC = () => (
  <>
    <Composition id="SeaplaneShort" component={SeaplaneShort} durationInFrames={750} {...portrait} />
    <Composition id="SeaplanePilotThumbnail" component={PilotThumbnail} durationInFrames={1} {...portrait} />
    <Composition id="SeaplaneGateThumbnail" component={GateThumbnail} durationInFrames={1} {...portrait} />
  </>
);

registerRoot(Root);
