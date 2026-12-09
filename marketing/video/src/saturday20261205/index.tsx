import {
  AbsoluteFill, Audio, Composition, Img, Sequence, interpolate,
  registerRoot, staticFile, useCurrentFrame,
} from "remotion";
import captions from "./en.json";

const run = "youtube-short-20261205-saturday-01";
const art = staticFile("cards/clockmaker.png");
const cream = "#fff1d4";
const brass = "#e6ae62";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';

const Panel: React.FC<{children: React.ReactNode}> = ({ children }) => (
  <AbsoluteFill style={{
    background: "radial-gradient(ellipse at 48% 48%, #4b3528, #201b26 69%, #14141c)",
    color: cream, fontFamily: font, overflow: "hidden",
  }}>{children}</AbsoluteFill>
);

const Heading: React.FC<{children: React.ReactNode; top: number; size?: number}> = (
  { children, top, size = 90 },
) => (
  <div style={{
    position: "absolute", left: 75, right: 75, top, textAlign: "center",
    fontSize: size, lineHeight: 1.01, fontWeight: 850, letterSpacing: -2,
  }}>{children}</div>
);

const Clue: React.FC<{
  x: number; y: number; width: number; height: number;
  artWidth: number; artX: number; artY: number; opacity?: number;
}> = ({x, y, width, height, artWidth, artX, artY, opacity = 1}) => (
  <div style={{
    position: "absolute", left: x, top: y, width, height, opacity,
    overflow: "hidden", borderRadius: 26, border: `5px solid ${brass}`,
    boxShadow: "0 18px 38px #120f1db0",
  }}>
    <Img src={art} style={{position: "absolute", width: artWidth, left: artX, top: artY}} />
  </div>
);

const FullCard: React.FC<{width: number; top: number; tilt?: number}> = ({width, top, tilt = 0}) => (
  <Img src={art} style={{
    position: "absolute", left: (1080 - width) / 2, top, width, borderRadius: 21,
    boxShadow: "0 24px 52px #0f0c15ad", transform: `rotate(${tilt}deg)`,
  }} />
);

const Puzzle: React.FC = () => {
  const frame = useCurrentFrame();
  const second = interpolate(frame, [112, 125], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Panel>
      <Heading top={244}>Guess this cat’s job</Heading>
      <Clue x={105} y={440} width={870} height={393} artWidth={1790} artX={-740} artY={-1075} />
      <Clue x={105} y={867} width={870} height={411} artWidth={1550} artX={-329} artY={-600} opacity={second} />
    </Panel>
  );
};

const Answer: React.FC = () => {
  const frame = useCurrentFrame();
  const outro = frame >= 166;
  const top = interpolate(frame, [0, 15], [396, 378], { extrapolateRight: "clamp" });
  return (
    <Panel>
      <Heading top={243} size={outro ? 69 : 86}>{outro ? "Find @PurrrfolioBot" : "Clockmaker"}</Heading>
      {!outro && <div style={{
        position: "absolute", inset: "339px 0 auto", textAlign: "center",
        fontSize: 33, fontWeight: 700, color: brass, letterSpacing: 2,
      }}>MYTHIC · PROFESSIONS</div>}
      <FullCard top={top + 27} width={650} />
    </Panel>
  );
};

const Caption: React.FC = () => {
  const ms = useCurrentFrame() * 1000 / 30;
  const index = captions.findIndex(({startMs, endMs}) => ms >= startMs && ms < endMs);
  const lines = [
    "Can you guess this cat’s job?", "Look at those tiny gears.", "A lens over one eye.",
    "Look at what he’s fixing.", "It’s a clock, of course.", "A Mythic Professions card.",
    "Find @PurrrfolioBot in Telegram.",
  ];
  if (index === -1) return null;
  return (
    <div style={{
      position: "absolute", bottom: 354, left: 86, right: 143,
      textAlign: "center", display: "flex", justifyContent: "center",
    }}>
      <div style={{
        padding: "13px 23px 17px", borderRadius: 16, background: "#14141cf5",
        color: cream, fontFamily: font, fontSize: 48, fontWeight: 750, lineHeight: 1.16,
      }}>{lines[index]}</div>
    </div>
  );
};

const ClockmakerShort: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={275}><Puzzle /></Sequence>
    <Sequence from={275}><Answer /></Sequence>
    <Caption />
    <Audio src={staticFile(`audio/generated/${run}-ducked.wav`)} />
    <Sequence from={3}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)} /></Sequence>
  </AbsoluteFill>
);

const LensThumb: React.FC = () => (
  <Panel>
    <Heading top={427} size={109}>What’s his job?</Heading>
    <Clue x={98} y={611} width={884} height={727} artWidth={1640} artX={-390} artY={-575} />
  </Panel>
);

const PosterThumb: React.FC = () => (
  <Panel>
    <Heading top={414} size={105}>He fixes time</Heading>
    <FullCard top={581} width={529} tilt={-4} />
  </Panel>
);

const portrait = {width: 1080, height: 1920, fps: 30};
const Root: React.FC = () => (
  <>
    <Composition id="ClockmakerShort" component={ClockmakerShort} durationInFrames={690} {...portrait} />
    <Composition id="ClockmakerLens" component={LensThumb} durationInFrames={1} {...portrait} />
    <Composition id="ClockmakerPoster" component={PosterThumb} durationInFrames={1} {...portrait} />
  </>
);

registerRoot(Root);
