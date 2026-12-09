import "../index.css";
import {Composition, registerRoot} from "remotion";
import {ClockmakerHunt, ClockmakerThumbnailPoster, ClockmakerThumbnailDetail} from "./ClockmakerHunt";

const Root: React.FC = () => <>
  <Composition id="ClockmakerHuntMonday20261005" component={ClockmakerHunt} durationInFrames={900} fps={30} width={1080} height={1920} />
  <Composition id="ClockmakerThumbnailPoster" component={ClockmakerThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ClockmakerThumbnailDetail" component={ClockmakerThumbnailDetail} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
