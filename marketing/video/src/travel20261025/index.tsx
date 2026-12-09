import {registerRoot,Composition} from "remotion";
import {TravelSunday,TravelThumbnailWeekend,TravelThumbnailWorld} from "./TravelSunday";

const Root=()=><>
  <Composition id="TravelSunday20261025" component={TravelSunday} durationInFrames={3000} fps={30} width={1920} height={1080}/>
  <Composition id="TravelThumbnailWeekend" component={TravelThumbnailWeekend} durationInFrames={1} fps={30} width={1280} height={720}/>
  <Composition id="TravelThumbnailWorld" component={TravelThumbnailWorld} durationInFrames={1} fps={30} width={1280} height={720}/>
</>;
registerRoot(Root);
