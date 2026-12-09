import "../index.css";
import {Composition, registerRoot} from "remotion";
import {FridayThumbnailChoice, FridayThumbnailTrio, ThreeCardFridayVideo} from "./ThreeCardFriday";

const Root: React.FC = () => <>
  <Composition id="ThreeCardFriday20261002" component={ThreeCardFridayVideo} durationInFrames={900} fps={30} width={1080} height={1920} />
  <Composition id="FridayThumbnailTrio" component={FridayThumbnailTrio} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FridayThumbnailChoice" component={FridayThumbnailChoice} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
