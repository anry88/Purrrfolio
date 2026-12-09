import "../index.css";
import {Composition, registerRoot} from "remotion";
import {OctoberRolloverVideo, ThumbnailCalendarTurn, ThumbnailOctoberAutumn} from "./OctoberRollover";

const Root: React.FC = () => <>
  <Composition id="OctoberRollover20261001" component={OctoberRolloverVideo} durationInFrames={1020} fps={30} width={1080} height={1920} />
  <Composition id="OctoberThumbnailCalendarTurn" component={ThumbnailCalendarTurn} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="OctoberThumbnailOctoberAutumn" component={ThumbnailOctoberAutumn} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
