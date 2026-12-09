import "../index.css";
import {Composition, registerRoot} from "remotion";
import {SaturdayThumbnailDetail, SaturdayThumbnailSplit, TwoFoodMoodsVideo} from "./TwoFoodMoods";

const Root: React.FC = () => <>
  <Composition id="TwoFoodMoodsSaturday20261003" component={TwoFoodMoodsVideo} durationInFrames={960} fps={30} width={1080} height={1920} />
  <Composition id="SaturdayThumbnailSplit" component={SaturdayThumbnailSplit} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SaturdayThumbnailDetail" component={SaturdayThumbnailDetail} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
