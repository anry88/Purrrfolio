import { Composition, registerRoot } from "remotion";
import {
  DinnerThumbnail,
  FoodSunday,
  SpoonfulThumbnail,
  duration,
} from "./FoodSunday";

const Root = () => (
  <>
    <Composition
      id="FoodSunday20261122"
      component={FoodSunday}
      fps={30}
      durationInFrames={duration}
      width={1920}
      height={1080}
    />
    <Composition
      id="DinnerThumbnail"
      component={DinnerThumbnail}
      fps={30}
      durationInFrames={1}
      width={1280}
      height={720}
    />
    <Composition
      id="SpoonfulThumbnail"
      component={SpoonfulThumbnail}
      fps={30}
      durationInFrames={1}
      width={1280}
      height={720}
    />
  </>
);

registerRoot(Root);
