import "../index.css";
import {Composition, registerRoot} from "remotion";
import {RainToRainbow, RainThumbnailPoster, RainThumbnailSplit} from "./RainToRainbow";

const Root: React.FC = () => <>
  <Composition id="RainToRainbowMonday20261012" component={RainToRainbow} durationInFrames={900} fps={30} width={1080} height={1920} />
  <Composition id="RainThumbnailSplit" component={RainThumbnailSplit} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="RainThumbnailPoster" component={RainThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
