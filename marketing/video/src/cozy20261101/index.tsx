import {registerRoot,Composition} from "remotion";
import {CozySunday,CozyThumbnailBox,CozyThumbnailCorners} from "./CozySunday";
const Root=()=><>
  <Composition id="CozySunday20261101" component={CozySunday} durationInFrames={2460} fps={30} width={1920} height={1080}/>
  <Composition id="CozyThumbnailBox" component={CozyThumbnailBox} durationInFrames={1} fps={30} width={1280} height={720}/>
  <Composition id="CozyThumbnailCorners" component={CozyThumbnailCorners} durationInFrames={1} fps={30} width={1280} height={720}/>
</>;
registerRoot(Root);
