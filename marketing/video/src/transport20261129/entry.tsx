import { Composition, registerRoot } from "remotion";
import {
  duration,
  RideThumbnail,
  StarshipThumbnail,
  TransportSunday,
} from "./TransportSunday";

const Root = () => (
  <>
    <Composition
      id="TransportSunday20261129"
      component={TransportSunday}
      fps={30}
      durationInFrames={duration}
      width={1920}
      height={1080}
    />
    <Composition
      id="StarshipThumbnail"
      component={StarshipThumbnail}
      fps={30}
      durationInFrames={1}
      width={1280}
      height={720}
    />
    <Composition
      id="RideThumbnail"
      component={RideThumbnail}
      fps={30}
      durationInFrames={1}
      width={1280}
      height={720}
    />
  </>
);

registerRoot(Root);
