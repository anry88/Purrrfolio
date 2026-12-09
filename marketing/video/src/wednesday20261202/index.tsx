import { Composition, registerRoot } from "remotion";
import {
  MoonTicketShort,
  MoonTicketThumbnail,
  TrainPortraitThumbnail,
} from "./MoonTicket";
import { durationSeconds, fps } from "./timeline";

const portrait = { fps, width: 1080, height: 1920 };

const Root: React.FC = () => (
  <>
    <Composition
      id="MoonTicketShort"
      component={MoonTicketShort}
      durationInFrames={durationSeconds * fps}
      {...portrait}
    />
    <Composition
      id="MoonTicketThumbnail"
      component={MoonTicketThumbnail}
      durationInFrames={1}
      {...portrait}
    />
    <Composition
      id="TrainPortraitThumbnail"
      component={TrainPortraitThumbnail}
      durationInFrames={1}
      {...portrait}
    />
  </>
);

registerRoot(Root);
