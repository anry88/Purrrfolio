import "../index.css";
import {Composition, registerRoot} from "remotion";
import {HitchhikerVideo, HitchhikerThumbnailSign, HitchhikerThumbnailChoice} from "./Hitchhiker";

const Root: React.FC = () => <>
  <Composition id="Hitchhiker20261026" component={HitchhikerVideo} durationInFrames={1050} fps={30} width={1080} height={1920}/>
  <Composition id="HitchhikerThumbnailSign" component={HitchhikerThumbnailSign} durationInFrames={1} fps={30} width={1080} height={1920}/>
  <Composition id="HitchhikerThumbnailChoice" component={HitchhikerThumbnailChoice} durationInFrames={1} fps={30} width={1080} height={1920}/>
</>;
registerRoot(Root);
