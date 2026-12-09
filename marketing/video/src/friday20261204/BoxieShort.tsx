import type { CSSProperties } from "react";
import { AbsoluteFill, Audio, interpolate, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import captions from "./captions/en.json";

const runId = "youtube-short-20261204-friday-01";
const card = staticFile("cards/boxie.png");
const ink = "#30241a";
const cream = "#fff3d7";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const centered: CSSProperties = { position: "absolute", textAlign: "center", left: 65, right: 65 };
const typeset: CSSProperties = { fontWeight: 850, letterSpacing: -2, lineHeight: 1.02 };
const printStyle: CSSProperties = {
  position: "absolute",
  overflow: "hidden",
  borderRadius: 26,
  boxShadow: "0 28px 54px #15181172",
};

const Paper: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      background: dark
        ? "radial-gradient(ellipse at 44% 38%, #49634a 0%, #243a2f 63%, #17271e 100%)"
        : "radial-gradient(ellipse at 36% 28%, #fae8c1 0%, #e7be85 62%, #bc8757 100%)",
      color: dark ? cream : ink,
      fontFamily: font,
    }}
  >
    {children}
  </AbsoluteFill>
);

const CardPrint: React.FC<{ width: number; top: number; rotate?: number }> = ({
  width,
  top,
  rotate = 0,
}) => (
  <Img
    src={card}
    style={{
      ...printStyle,
      width,
      top,
      left: (1080 - width) / 2,
      transform: `rotate(${rotate}deg)`,
    }}
  />
);

const Detail: React.FC<{ top: number; height: number; focus: "cat" | "drawing"; drift?: number }> = ({
  top,
  height,
  focus,
  drift = 0,
}) => (
  <div style={{ ...printStyle, top, height, width: 884, left: 98, border: "6px solid #fff0c9" }}>
    <Img
      src={card}
      style={{
        position: "absolute",
        width: 1300,
        left: -180,
        top: (focus === "cat" ? -454 : -805) + drift,
      }}
    />
  </div>
);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const answer = frame >= 50;
  return (
    <Paper>
      <Detail top={430} height={770} focus="cat" drift={interpolate(frame, [0, 100], [20, -5], clamp)} />
      <div style={{ ...centered, ...typeset, top: 223, fontSize: 92 }}>
        {answer ? "He chose the box." : "I bought him a bed."}
      </div>
    </Paper>
  );
};

const Nameplate: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Paper>
      <Detail top={434} height={703} focus="drawing" drift={interpolate(frame, [0, 150], [15, -15], clamp)} />
      <div style={{ ...centered, ...typeset, top: 243, fontSize: 92 }}>
        {frame >= 88 ? "His own nameplate." : "Look at the front."}
      </div>
    </Paper>
  );
};

const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const outro = frame >= 197;
  const rise = interpolate(frame, [0, 14, 186], [32, 0, -11], clamp);
  return (
    <Paper dark>
      <CardPrint width={658} top={375 + rise} rotate={-1.2} />
      {outro ? (
        <div style={{ ...centered, ...typeset, top: 210, fontSize: 71 }}>Find @PurrrfolioBot</div>
      ) : (
        <div style={{ ...centered, ...typeset, top: 212, fontSize: 71 }}>Legendary Cozy Home</div>
      )}
    </Paper>
  );
};

const Caption: React.FC = () => {
  const ms = useCurrentFrame() * 1000 / 30;
  const cue = captions.find(({ startMs, endMs }) => ms >= startMs && ms < endMs);
  if (!cue) return null;
  return (
    <div style={{ ...centered, bottom: 352, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          maxWidth: 760,
          background: "#1a221c",
          borderRadius: 17,
          padding: "15px 25px 18px",
          color: cream,
          fontSize: 53,
          fontWeight: 750,
          lineHeight: 1.16,
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

export const BoxieShort: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: font }}>
    <Sequence durationInFrames={109}><Hook /></Sequence>
    <Sequence from={109} durationInFrames={151}><Nameplate /></Sequence>
    <Sequence from={260}><Reveal /></Sequence>
    <Caption />
    <Audio src={staticFile(`audio/generated/${runId}-ducked.wav`)} />
    <Sequence from={3}>
      <Audio src={staticFile(`audio/generated/${runId}-voice.wav`)} />
    </Sequence>
  </AbsoluteFill>
);

export const CloseupThumbnail: React.FC = () => (
  <Paper dark>
    <Detail top={590} height={790} focus="cat" />
    <div style={{ ...centered, ...typeset, top: 418, fontSize: 110 }}>He took the box</div>
  </Paper>
);

export const PosterThumbnail: React.FC = () => (
  <Paper>
    <CardPrint width={536} top={577} rotate={-6} />
    <div style={{ ...centered, ...typeset, top: 419, fontSize: 104 }}>Box, sweet box</div>
  </Paper>
);
