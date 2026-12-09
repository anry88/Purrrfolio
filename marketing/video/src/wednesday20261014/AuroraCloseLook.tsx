import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import captions from "../../../runs/youtube-short-20261014-wednesday-01/captions/en.json";

const art = staticFile("cards/aurora.png");
const ink = "#f9f1e9";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';

const Backdrop: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 48% 25%, #305777 0%, #1d274b 47%, #352044 100%)"}}>
  <div style={{position: "absolute", inset: 30, border: "2px solid #e8bdc063", borderRadius: 48}} />
</AbsoluteFill>;

const Heading: React.FC<{eyebrow: string; title: string; top?: number}> = ({eyebrow, title, top = 138}) => <div style={{position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: font, color: ink}}>
  <div style={{fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "#a3e7df"}}>{eyebrow}</div>
  <div style={{fontSize: 78, lineHeight: 1.02, fontWeight: 950, marginTop: 19}}>{title}</div>
</div>;

const Detail: React.FC<{focus: "sky" | "cat"}> = ({focus}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sky = focus === "sky";
  const drift = interpolate(frame, [0, 6 * fps], [0, sky ? -35 : 25], {extrapolateRight: "clamp"});
  return <AbsoluteFill><Backdrop /><Heading eyebrow="ONE REAL WEATHER CARD" title={sky ? "Look at the sky" : "Now find the cat"} />
    <div style={{position: "absolute", top: 485, left: 85, width: 910, height: 885, overflow: "hidden", borderRadius: 42, border: "6px solid #ffc9c8", boxShadow: "0 28px 70px #101333b0"}}>
      <Img src={art} style={{position: "absolute", width: 1200, height: 1800, maxWidth: "none", left: sky ? -152 : -115, top: (sky ? -85 : -650) + drift}} />
    </div>
    <div style={{position: "absolute", top: 1410, left: 120, right: 120, color: ink, textAlign: "center", fontFamily: font, fontWeight: 850, fontSize: 39}}>{sky ? "Green and violet above the snow" : "A little watcher under the lights"}</div>
  </AbsoluteFill>;
};

const CardPanel: React.FC<{closing?: boolean}> = ({closing = false}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 220], [0.96, 1], {extrapolateRight: "clamp"});
  return <AbsoluteFill><Backdrop /><Heading eyebrow={closing ? "WEATHER & SEASONS" : "THE FULL CARD"} title={closing ? "Your favorite detail?" : "Aurora · Mythic"} />
    <Img src={art} style={{position: "absolute", top: closing ? 420 : 385, left: closing ? 255 : 200, width: closing ? 570 : 680, height: closing ? 855 : 1020, borderRadius: 35, boxShadow: "0 30px 65px #090f32aa", scale}} />
    <div style={{position: "absolute", top: closing ? 1330 : 1450, left: 100, right: 100, color: ink, textAlign: "center", fontFamily: font, fontWeight: 850, fontSize: closing ? 40 : 38}}>{closing ? "Find @PurrrfolioBot in Telegram" : "A real card · Available all year"}</div>
  </AbsoluteFill>;
};

const BurnedCaption: React.FC = () => {
  const {fps} = useVideoConfig();
  const ms = useCurrentFrame() * 1000 / fps;
  const cue = captions.find((item) => ms >= item.startMs && ms < item.endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 170, left: 70, right: 70, background: "#111b37ec", color: "white", borderRadius: 21, padding: "13px 22px", textAlign: "center", fontFamily: font, fontSize: 35, lineHeight: 1.15, fontWeight: 850}}>{cue.text}</div>;
};

export const AuroraCloseLook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = frame < 5 * fps ? <Detail focus="sky" /> : frame < 11 * fps ? <Detail focus="cat" /> : frame < 21 * fps ? <CardPanel /> : <CardPanel closing />;
  const opacity = interpolate(frame, [0, 18, 32 * fps - 18, 32 * fps - 1], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return <AbsoluteFill style={{opacity}}>
    <Audio src={staticFile("audio/generated/youtube-short-20261014-wednesday-01-music.wav")} volume={f => f >= 2 * fps && f <= 24 * fps ? 0.708 : 1} />
    <Sequence from={2 * fps}><Audio src={staticFile("audio/generated/youtube-short-20261014-wednesday-01-voice.wav")} /></Sequence>
    {scene}<BurnedCaption />
  </AbsoluteFill>;
};

export const AuroraThumbnailSky: React.FC = () => <AbsoluteFill><Backdrop /><Heading eyebrow="WEATHER & SEASONS" title="LOOK INSIDE AURORA" top={320} /><div style={{position: "absolute", top: 575, left: 82, width: 916, height: 930, overflow: "hidden", borderRadius: 43, border: "6px solid #ffc9c8"}}><Img src={art} style={{width: 916, height: 1374}} /></div><div style={{position: "absolute", top: 1540, left: 100, right: 100, color: ink, fontFamily: font, textAlign: "center", fontSize: 49, fontWeight: 950}}>MYTHIC</div></AbsoluteFill>;

export const AuroraThumbnailCard: React.FC = () => <AbsoluteFill><Backdrop /><Heading eyebrow="A REAL PURRRFOLIO CARD" title="MYTHIC WEATHER CARD" top={320} /><Img src={art} style={{position: "absolute", top: 570, left: 170, width: 740, height: 1110, borderRadius: 38, boxShadow: "0 30px 70px #071332aa"}} /></AbsoluteFill>;
