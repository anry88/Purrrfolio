import { Composition, registerRoot } from "remotion";
import { SnowDay, SnowDayThumb, SkaterThumb } from "./SnowDay";

const format = { width: 1080, height: 1920, fps: 30 };

const Root: React.FC = () => (
  <>
    <Composition
      id="SnowDay"
      component={SnowDay}
      durationInFrames={810}
      {...format}
    />
    <Composition
      id="SnowDayThumb"
      component={SnowDayThumb}
      durationInFrames={1}
      {...format}
    />
    <Composition
      id="SkaterThumb"
      component={SkaterThumb}
      durationInFrames={1}
      {...format}
    />
  </>
);

registerRoot(Root);
