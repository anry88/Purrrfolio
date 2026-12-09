import { Composition, registerRoot } from "remotion";
import { BakeryShort, BikeThumb, StarshipThumb } from "./BakeryShort";
import { duration, fps } from "./route";

const format = { width: 1080, height: 1920, fps };

const Root: React.FC = () => (
  <>
    <Composition
      id="BakeryShort"
      component={BakeryShort}
      durationInFrames={duration * fps}
      {...format}
    />
    <Composition
      id="StarshipThumb"
      component={StarshipThumb}
      durationInFrames={1}
      {...format}
    />
    <Composition
      id="BikeThumb"
      component={BikeThumb}
      durationInFrames={1}
      {...format}
    />
  </>
);

registerRoot(Root);
