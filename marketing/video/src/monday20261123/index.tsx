import { Composition, registerRoot } from "remotion";
import {
  MidnightSnack,
  MidnightThumbnailPair,
  MidnightThumbnailPortrait,
} from "./MidnightSnack";

const format = { fps: 30, width: 1080, height: 1920 };

const Root: React.FC = () => (
  <>
    <Composition
      id="MidnightSnack"
      component={MidnightSnack}
      durationInFrames={702}
      {...format}
    />
    <Composition
      id="MidnightThumbnailPair"
      component={MidnightThumbnailPair}
      durationInFrames={1}
      {...format}
    />
    <Composition
      id="MidnightThumbnailPortrait"
      component={MidnightThumbnailPortrait}
      durationInFrames={1}
      {...format}
    />
  </>
);

registerRoot(Root);
