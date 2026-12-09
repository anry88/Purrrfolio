import "../index.css";
import {Composition, registerRoot} from "remotion";
import {SeptemberRolloverVideo, ThumbnailBeforeAfter, ThumbnailSeasonPair} from "./SeptemberRollover";

const Root: React.FC = () => <>
  <Composition id="SeptemberRollover20260930" component={SeptemberRolloverVideo} durationInFrames={1140} fps={30} width={1080} height={1920} />
  <Composition id="SeptemberRolloverThumbnailBeforeAfter" component={ThumbnailBeforeAfter} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SeptemberRolloverThumbnailSeasonPair" component={ThumbnailSeasonPair} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
