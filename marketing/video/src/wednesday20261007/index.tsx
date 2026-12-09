import "../index.css";
import {Composition, registerRoot} from "remotion";
import {SixJobs, SixJobsThumbnailDuel, SixJobsThumbnailPoster} from "./SixJobs";

const Root: React.FC = () => <>
  <Composition id="SixJobsWednesday20261007" component={SixJobs} durationInFrames={1080} fps={30} width={1080} height={1920} />
  <Composition id="SixJobsThumbnailPoster" component={SixJobsThumbnailPoster} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SixJobsThumbnailDuel" component={SixJobsThumbnailDuel} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
