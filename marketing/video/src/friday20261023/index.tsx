import "../index.css";
import {Composition, registerRoot} from "remotion";
import {PumpkinMarkerFriday, PumpkinThumbnailGallery, PumpkinThumbnailMarkers} from "./PumpkinMarker";
const Root: React.FC = () => <>
  <Composition id="PumpkinMarkerFriday20261023" component={PumpkinMarkerFriday} durationInFrames={960} fps={30} width={1080} height={1920} />
  <Composition id="PumpkinThumbnailGallery" component={PumpkinThumbnailGallery} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PumpkinThumbnailMarkers" component={PumpkinThumbnailMarkers} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
registerRoot(Root);
