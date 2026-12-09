import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  directionAt,
  DEMO_CUES,
  mouthAt,
  type SpeechTrack,
  type ActingCue,
} from "../../../../assets/marketing/purrcy-rig/v2/rig.mjs";
import speech from "../../../../assets/marketing/purrcy-rig/v2/demo/speech.json";
import { PurrcyAvatar } from "./PurrcyAvatar";

export type PurrcyPerformance = {
  audioSrc: string;
  speech: SpeechTrack;
  cues: ActingCue[];
  captions: { start: number; end: number; text: string }[];
  durationInSeconds: number;
};

export const defaultPerformance: PurrcyPerformance = {
  audioSrc: "purrcy-rig/v2/demo/fenrir.wav",
  speech,
  cues: DEMO_CUES,
  durationInSeconds: 21,
  captions: [
    { start: 0.2, end: 1.9, text: "Good evening, cozy collectors." },
    {
      start: 1.9,
      end: 5.125,
      text: "I'm Purrcy, your Sunday Purrrfolio host.",
    },
    {
      start: 5.65,
      end: 11.4,
      text: "Today, we're opening one pack, meeting three cat cards, and seeing why every pull matters.",
    },
    {
      start: 11.925,
      end: 16.188,
      text: "In Purrrfolio, each pack reveals three randomly rolled cards.",
    },
  ],
};

export const PurrcyRigTransparent: React.FC<PurrcyPerformance> = (props) => {
  const time = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill>
      {/* The shared project stylesheet gives body an opaque background. */}
      <style>{"html, body { background: transparent; }"}</style>
      <Audio src={staticFile(props.audioSrc)} />
      <PurrcyAvatar
        time={time}
        mouth={mouthAt(props.speech, time)}
        {...directionAt(props.cues, time)}
      />
    </AbsoluteFill>
  );
};

export const PurrcyRigDemo: React.FC<PurrcyPerformance> = (props) => {
  const time = useCurrentFrame() / useVideoConfig().fps;
  const caption = props.captions.find((x) => time >= x.start && time < x.end);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#e6dccb",
        color: "#243e32",
        fontFamily: "Georgia, serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 335,
          top: 58,
          width: 1250,
          height: 1340,
          borderRadius: "620px 620px 0 0",
          backgroundColor: "#f1e8d8",
          border: "2px solid #d8cbb7",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 66,
          fontSize: 25,
          letterSpacing: 5,
          fontFamily: "sans-serif",
          fontWeight: 700,
        }}
      >
        PURRRFOLIO
      </div>
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 71,
          fontSize: 22,
          letterSpacing: 3,
          fontFamily: "sans-serif",
        }}
      >
        SUNDAY PAWCAST
      </div>
      <div
        style={{
          position: "absolute",
          left: 360,
          top: -38,
          width: 1200,
          height: 1200,
        }}
      >
        <PurrcyRigTransparent {...props} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 155,
          width: "100%",
          backgroundColor: "#bda487",
          borderTop: "3px solid #aa8e6d",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 90,
          bottom: 64,
          backgroundColor: "#fff9ec",
          padding: "18px 36px",
          borderRadius: 12,
          fontSize: 42,
        }}
      >
        Purrcy
      </div>
      {caption && (
        <div
          style={{
            position: "absolute",
            left: 450,
            right: 100,
            bottom: 48,
            minHeight: 75,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 30,
            lineHeight: 1.35,
            fontFamily: "sans-serif",
            textAlign: "center",
            color: "#263b30",
            backgroundColor: "#fff9ec",
            borderRadius: 12,
            padding: "16px 28px",
          }}
        >
          {caption.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
