import { Composition, registerRoot } from "remotion";
import { DessertDinner, MenuThumb, PortraitThumb } from "./DessertDinner";

const format = { width: 1080, height: 1920, fps: 30 };

const Root: React.FC = () => (
  <>
    <Composition
      id="DessertDinner"
      component={DessertDinner}
      durationInFrames={750}
      {...format}
    />
    <Composition
      id="MenuThumb"
      component={MenuThumb}
      durationInFrames={1}
      {...format}
    />
    <Composition
      id="PortraitThumb"
      component={PortraitThumb}
      durationInFrames={1}
      {...format}
    />
  </>
);

registerRoot(Root);
