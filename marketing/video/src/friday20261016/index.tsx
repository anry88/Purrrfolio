import "../index.css";
import {Composition, registerRoot} from "remotion";
import {DragonCostumeFriday, DragonThumbnailReveal, DragonThumbnailWindow} from "./DragonCostume";

const Root: React.FC = () => <>
  <Composition id="DragonCostumeFriday20261016" component={DragonCostumeFriday} durationInFrames={1080} fps={30} width={1080} height={1920} />
  <Composition id="DragonThumbnailReveal" component={DragonThumbnailReveal} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="DragonThumbnailWindow" component={DragonThumbnailWindow} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
