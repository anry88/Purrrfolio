import "../index.css";
import {Composition, registerRoot} from "remotion";
import {PumpkinStory, PumpkinThumbnailDetail, PumpkinThumbnailPoster} from "./PumpkinStory";

const Root: React.FC = () => <>
  <Composition id="PumpkinStoryFriday20261009" component={PumpkinStory} durationInFrames={780} fps={30} width={1080} height={1920} />
  <Composition id="PumpkinThumbnailDetail" component={PumpkinThumbnailDetail} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PumpkinThumbnailPoster" component={PumpkinThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
