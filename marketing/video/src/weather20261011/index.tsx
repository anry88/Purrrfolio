import { registerRoot, Composition } from "remotion";
import { WeatherSunday, WeatherThumbnailAurora, WeatherThumbnailGallery } from "./WeatherSunday";

const Root = () => <>
  <Composition id="WeatherSunday20261011" component={WeatherSunday} durationInFrames={3150} fps={30} width={1920} height={1080} />
  <Composition id="WeatherThumbnailGallery" component={WeatherThumbnailGallery} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="WeatherThumbnailAurora" component={WeatherThumbnailAurora} durationInFrames={1} fps={30} width={1280} height={720} />
</>;
registerRoot(Root);
