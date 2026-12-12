import {
  AbsoluteFill, Audio, Composition, Img, Sequence, interpolate,
  registerRoot, staticFile, useCurrentFrame,
} from "remotion";
import captions from "./en.json";

const fps = 30;
const run = "youtube-short-20261212-saturday-01";
const opera = staticFile("cards/opera-diva.png");
const triangle = staticFile("cards/triangle-player.png");
const ink = "#201628";
const cream = "#fff2d9";
const gold = "#ffd090";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';

const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{
    overflow: "hidden", fontFamily: font, color: cream,
    background: "radial-gradient(ellipse at 50% 39%, #724355, #3b233a 54%, #1e1429 86%)",
  }}>
    <div style={{
      position: "absolute", top: 363, left: 94, width: 892, height: 970,
      background: "radial-gradient(ellipse, #f5ac7166, transparent 68%)",
    }} />
    {children}
  </AbsoluteFill>
);

const Title: React.FC<{children: React.ReactNode; top?: number; size?: number}> = (
  {children, top = 261, size = 86},
) => (
  <div style={{
    position: "absolute", top, left: 62, right: 62, textAlign: "center",
    fontSize: size, fontWeight: 850, lineHeight: 1.05, letterSpacing: -2.5,
  }}>{children}</div>
);

const Card: React.FC<{src: string; x: number; y: number; width: number; angle?: number}> = (
  {src, x, y, width, angle = 0},
) => (
  <Img src={src} style={{
    position: "absolute", left: x, top: y, width, borderRadius: 16,
    transform: `rotate(${angle}deg)`, boxShadow: "0 21px 42px #100810bd",
  }} />
);

const AuditionPair: React.FC<{top: number}> = ({top}) => (
  <>
    <Card src={opera} x={117} y={top} width={408} angle={-6} />
    <Card src={triangle} x={555} y={top + 52} width={408} angle={6} />
  </>
);

const Opener: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, 14], [21, 0], {extrapolateRight: "clamp"});
  return (
    <Stage>
      <Title>One spot left<br />in the cat band</Title>
      <AuditionPair top={544 + rise} />
    </Stage>
  );
};

const Audition: React.FC<{performer: "opera" | "triangle"}> = ({performer}) => {
  const frame = useCurrentFrame();
  const diva = performer === "opera";
  const rise = interpolate(frame, [0, 14], [23, 0], {extrapolateRight: "clamp"});
  return (
    <Stage>
      <Title size={79}>{diva ? "Opera Diva" : "Triangle Player"}</Title>
      <div style={{
        position: "absolute", top: 368, width: "100%", textAlign: "center",
        color: gold, fontSize: 33, letterSpacing: 3, fontWeight: 750,
      }}>{diva ? "EPIC" : "COMMON"}</div>
      <Card src={diva ? opera : triangle} x={222} y={438 + rise} width={636} />
    </Stage>
  );
};

const Encore: React.FC = () => {
  const frame = useCurrentFrame();
  const showHandle = frame >= 149;
  return (
    <Stage>
      <Title size={showHandle ? 67 : 77}>
        {showHandle ? "Find @PurrrfolioBot" : "Who gets the last spot?"}
      </Title>
      <div style={{
        position: "absolute", top: 374, width: "100%", textAlign: "center",
        color: gold, fontSize: 37, fontWeight: 700,
      }}>{showHandle ? "in Telegram" : "Music & Dance"}</div>
      <AuditionPair top={529} />
    </Stage>
  );
};

const captionText = [
  "One spot left in my cat band.",
  "Opera Diva came dressed for a sold-out show.",
  "Triangle Player hit one note and looked delighted.",
  "That was the whole audition.",
  "I'd collect them both.",
  "Who gets your last spot?",
  "Find @PurrrfolioBot in Telegram.",
];

const BurnedCaptions: React.FC = () => {
  const ms = useCurrentFrame() * 1000 / fps;
  const index = captions.findIndex(({startMs, endMs}) => startMs <= ms && ms < endMs);
  if (index < 0) return null;
  return (
    <div style={{
      position: "absolute", top: 1410, left: 90, right: 142,
      display: "flex", justifyContent: "center", textAlign: "center",
    }}>
      <div style={{
        color: cream, background: ink, padding: "14px 22px", borderRadius: 18,
        fontFamily: font, fontSize: 47, fontWeight: 760, lineHeight: 1.15,
      }}>{captionText[index]}</div>
    </div>
  );
};

const BandAudition: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={132}><Opener /></Sequence>
    <Sequence from={132} durationInFrames={117}><Audition performer="opera" /></Sequence>
    <Sequence from={249} durationInFrames={246}><Audition performer="triangle" /></Sequence>
    <Sequence from={495}><Encore /></Sequence>
    <BurnedCaptions />
    <Audio src={staticFile(`audio/generated/${run}-ducked.wav`)} />
    <Sequence from={6}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)} /></Sequence>
  </AbsoluteFill>
);

const SoloThumbnail: React.FC = () => (
  <Stage>
    <Title top={423} size={106}>One note?!</Title>
    <div style={{
      position: "absolute", left: 98, top: 590, width: 884, height: 771,
      borderRadius: 44, overflow: "hidden", border: `5px solid ${gold}`,
      boxShadow: "0 20px 44px #100810ac",
    }}>
      <Img src={triangle} style={{width: 1210, position: "absolute", left: -149, top: -330}} />
    </div>
  </Stage>
);

const PairThumbnail: React.FC = () => (
  <Stage>
    <Title top={414} size={98}>Who gets the solo?</Title>
    <AuditionPair top={629} />
  </Stage>
);

const portrait = {width: 1080, height: 1920, fps};
const Root: React.FC = () => (
  <>
    <Composition id="BandAudition" component={BandAudition} durationInFrames={810} {...portrait} />
    <Composition id="BandSoloThumb" component={SoloThumbnail} durationInFrames={1} {...portrait} />
    <Composition id="BandPairThumb" component={PairThumbnail} durationInFrames={1} {...portrait} />
  </>
);

registerRoot(Root);
