import { Composition, registerRoot } from "remotion";
import {
  CalendarThumb,
  DecemberShort,
  fps,
  OrnamentThumb,
  seconds,
} from "./DecemberShort";

const format = { width: 1080, height: 1920, fps };
const Root: React.FC = () => (
  <>
    <Composition
      id="DecemberCalendarShort"
      component={DecemberShort}
      durationInFrames={seconds * fps}
      {...format}
    />
    <Composition
      id="DecemberOrnamentThumbnail"
      component={OrnamentThumb}
      durationInFrames={1}
      {...format}
    />
    <Composition
      id="DecemberCalendarThumbnail"
      component={CalendarThumb}
      durationInFrames={1}
      {...format}
    />
  </>
);

registerRoot(Root);
