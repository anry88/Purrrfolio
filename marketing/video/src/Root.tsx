import "./index.css";
import {
  PurrcyRigDemo,
  PurrcyRigTransparent,
  defaultPerformance,
} from "./purrcy/PurrcyRigDemo";
import { BakerSaturdayVideo } from "./BakerSaturdayVideo";
import {
  BakerThumbnailCloseup,
  BakerThumbnailPoster,
} from "./saturday/BakerThumbnails";
import { Composition, Folder } from "remotion";
import { PilotVideo } from "./PilotVideo";
import { CozyHomeFridayVideo } from "./CozyHomeFridayVideo";
import { BoxieScene } from "./scenes/BoxieScene";
import { CtaScene } from "./scenes/CtaScene";
import { GardenerScene } from "./scenes/GardenerScene";
import { HookScene } from "./scenes/HookScene";
import { SleepyScene } from "./scenes/SleepyScene";
import { SundayPilotVideo } from "./sunday/SundayPilotVideo";
import { ProfessionsSunday, ProfessionsThumbnailTown, ProfessionsThumbnailClockmaker } from "./sunday20261004/ProfessionsSunday";
import {
  SundayThumbnailMechanics,
  SundayThumbnailPack,
} from "./sunday/SundayThumbnails";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="PurrcyRig">
        <Composition
          id="PurrcyRigDemo"
          component={PurrcyRigDemo}
          defaultProps={defaultPerformance}
          calculateMetadata={({ props }) => ({
            durationInFrames: Math.max(
              1,
              Math.ceil(props.durationInSeconds * 30),
            ),
          })}
          durationInFrames={630}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="PurrcyRigTransparent"
          component={PurrcyRigTransparent}
          defaultProps={defaultPerformance}
          calculateMetadata={({ props }) => ({
            durationInFrames: Math.max(
              1,
              Math.ceil(props.durationInSeconds * 30),
            ),
          })}
          durationInFrames={630}
          fps={30}
          width={1000}
          height={1000}
        />
      </Folder>
      <Composition
        id="PurrrfolioSundayPilot20260927"
        component={SundayPilotVideo}
        durationInFrames={2640}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition id="PurrrfolioSundayProfessions20261004" component={ProfessionsSunday} durationInFrames={2580} fps={30} width={1920} height={1080} />
      <Composition id="ProfessionsThumbnailTown" component={ProfessionsThumbnailTown} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="ProfessionsThumbnailClockmaker" component={ProfessionsThumbnailClockmaker} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition
        id="SundayThumbnailPack"
        component={SundayThumbnailPack}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="SundayThumbnailMechanics"
        component={SundayThumbnailMechanics}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="PurrrfolioBakerSaturday20260926"
        component={BakerSaturdayVideo}
        durationInFrames={960}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BakerThumbnailCloseup"
        component={BakerThumbnailCloseup}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BakerThumbnailPoster"
        component={BakerThumbnailPoster}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PurrrfolioCozyHomeFriday20260925"
        component={CozyHomeFridayVideo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PurrrfolioPilot001"
        component={PilotVideo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      <Folder name="Pilot001Scenes">
        <Composition
          id="Pilot001Hook"
          component={HookScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Pilot001Sleepy"
          component={SleepyScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Pilot001Gardener"
          component={GardenerScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Pilot001Boxie"
          component={BoxieScene}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Pilot001Cta"
          component={CtaScene}
          durationInFrames={138}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};
