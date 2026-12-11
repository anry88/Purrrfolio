import {
  AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame,
} from "remotion";
import captions from "./captions/en.json";

const run = "youtube-short-20261211-friday-01";
const card = staticFile("cards/seaplane.png");
const ink = "#092e48";
const paper = "#fff3d8";
const brass = "#f7c983";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Canvas: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light }) => (
  <AbsoluteFill style={{
    overflow: "hidden",
    background: light
      ? "radial-gradient(ellipse at 30% 30%, #fff0cb, #efbd7d 82%)"
      : "radial-gradient(ellipse at 18% 28%, #1e5975, #12364f 58%, #071c31 100%)",
    color: light ? ink : paper,
    fontFamily: font,
  }}>
    {children}
  </AbsoluteFill>
);

const Artwork: React.FC<{ detail: "pilot" | "floats"; top: number; height: number; drift?: number }> = ({
  detail, top, height, drift = 0,
}) => (
  <div style={{
    position: "absolute", left: 73, top, width: 934, height, overflow: "hidden",
    borderRadius: "44px 44px 192px 44px", border: "7px solid #ffdd9d",
    boxShadow: "0 24px 56px #07152678",
  }}>
    <Img src={card} style={{
      position: "absolute", width: 1200, left: -136 + drift,
      top: detail === "pilot" ? -226 : -659,
    }} />
  </div>
);

const Heading: React.FC<{ top: number; children: React.ReactNode; size?: number }> = ({
  top, children, size = 112,
}) => (
  <div style={{
    position: "absolute", left: 77, right: 65, top, fontSize: size,
    fontWeight: 850, letterSpacing: -4, lineHeight: 0.98,
  }}>
    {children}
  </div>
);

const FullCard: React.FC<{ top: number; width: number; rotate?: number }> = ({
  top, width, rotate = 0,
}) => (
  <Img src={card} style={{
    position: "absolute", top, width, left: (1080 - width) / 2,
    boxShadow: "0 22px 70px #08233986", borderRadius: 26,
    transform: `rotate(${rotate}deg)`,
  }} />
);

const Caption: React.FC<{ seconds: number }> = ({ seconds }) => {
  const ms = seconds * 1000;
  const cue = captions.find(({ startMs, endMs }) => ms >= startMs && ms < endMs);
  if (!cue) return null;
  return (
    <div style={{
      position: "absolute", left: 85, right: 110, bottom: 330,
      display: "flex", justifyContent: "center",
    }}>
      <div style={{
        maxWidth: 830, borderRadius: 18, padding: "13px 25px 16px",
        background: "#081d2e", color: paper, fontSize: 55, fontWeight: 750,
        lineHeight: 1.12, textAlign: "center",
      }}>
        {cue === captions[6] ? "Collect the Rare Seaplane." : cue.text}
      </div>
    </div>
  );
};

export const SeaplaneShort: React.FC = () => {
  const frame = useCurrentFrame();
  const seconds = frame / 30;
  const floats = seconds >= captions[2].startMs / 1000;
  const reveal = seconds >= captions[5].startMs / 1000;
  const end = seconds >= captions[captions.length - 1].startMs / 1000;
  const drift = interpolate(frame, [0, 390], [10, -12], clamp);
  return (
    <Canvas light={reveal}>
      {reveal ? (
        <>
          <FullCard top={427} width={606} rotate={-3} />
          <Heading top={188} size={end ? 73 : 96}>
            {end ? "Find @PurrrfolioBot" : <>The whole bay<br />is gate one.</>}
          </Heading>
          {end && (
            <div style={{
              position: "absolute", left: 80, top: 302,
              fontSize: 42, fontWeight: 820, color: ink,
            }}>
              Rare · Transport
            </div>
          )}
        </>
      ) : (
        <>
          <Artwork top={537} height={795} detail={floats ? "floats" : "pilot"} drift={drift} />
          <Heading top={244}>
            {floats ? <>A runway<br /><span style={{ color: brass }}>made of water.</span></>
              : <>Where’s<br /><span style={{ color: brass }}>the runway?</span></>}
          </Heading>
        </>
      )}
      <Caption seconds={seconds} />
      <Audio src={staticFile(`audio/generated/${run}-ducked.wav`)} />
      <Sequence from={7}>
        <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
      </Sequence>
    </Canvas>
  );
};

export const PilotThumbnail: React.FC = () => (
  <Canvas>
    <Artwork detail="pilot" top={586} height={864} />
    <Heading top={425} size={85}>Where’s the runway?</Heading>
  </Canvas>
);

export const GateThumbnail: React.FC = () => (
  <Canvas light>
    <FullCard top={590} width={610} rotate={-7} />
    <Heading top={405} size={127}>No runway?</Heading>
  </Canvas>
);
