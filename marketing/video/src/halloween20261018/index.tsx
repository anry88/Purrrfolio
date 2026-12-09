import { registerRoot, Composition } from "remotion";
import { HalloweenSunday, HalloweenThumbnailFinale, HalloweenThumbnailGallery } from "./HalloweenSunday";

const Root = () => <>
  <Composition id="HalloweenSunday20261018" component={HalloweenSunday} durationInFrames={3420} fps={30} width={1920} height={1080} />
  <Composition id="HalloweenThumbnailGallery" component={HalloweenThumbnailGallery} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="HalloweenThumbnailFinale" component={HalloweenThumbnailFinale} durationInFrames={1} fps={30} width={1280} height={720} />
</>;
registerRoot(Root);
