import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import captions from "../../../runs/youtube-short-20261016-friday-01/captions/en.json";

const card = staticFile("cards/halloween-dragon-costume.png");
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const cream = "#fff3d9";

const Backdrop: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 50% 40%, #8b4c3b 0%, #422439 55%, #1d2033 100%)"}}>
  <div style={{position: "absolute", inset: 30, border: "3px solid #ffc17f77", borderRadius: 48}} />
  <div style={{position: "absolute", width: 850, height: 850, left: 115, top: 400, borderRadius: "50%", background: "#ffa85235", filter: "blur(100px)"}} />
</AbsoluteFill>;

const Card: React.FC<{top?: number; width?: number; left?: number; tilt?: number}> = ({top = 400, width = 660, left = 210, tilt = 0}) => <Img src={card} style={{position: "absolute", top, left, width, height: width * 1.5, borderRadius: 28, transform: `rotate(${tilt}deg)`, boxShadow: "0 35px 95px #120c22bb"}} />;

const Label: React.FC<{eyebrow: string; title: string; top?: number}> = ({eyebrow, title, top = 120}) => <div style={{position: "absolute", top, left: 70, right: 70, textAlign: "center", color: cream, fontFamily: font}}>
  <div style={{fontSize: 30, fontWeight: 900, letterSpacing: 4, color: "#ffcb86"}}>{eyebrow}</div>
  <div style={{fontSize: 72, fontWeight: 950, lineHeight: 1.04, marginTop: 18}}>{title}</div>
</div>;

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, 150], [45, -12], {extrapolateRight: "clamp"});
  return <AbsoluteFill><Backdrop /><Label eyebrow="HALLOWEEN COLLECTION" title="A tiny dragon?" />
    <div style={{position: "absolute", top: 455, left: 100, width: 880, height: 825, overflow: "hidden", borderRadius: 42, border: "5px solid #f7b86e"}}>
      <Img src={card} style={{position: "absolute", width: 1120, height: 1680, left: -115, top: -340 + rise}} />
    </div>
    <div style={{position: "absolute", top: 1350, left: 100, right: 100, textAlign: "center", color: cream, fontFamily: font, fontSize: 42, fontWeight: 850}}>Look under the hood</div>
  </AbsoluteFill>;
};

const Reveal: React.FC = () => <AbsoluteFill><Backdrop /><Label eyebrow="ONE REAL CARD" title="Dragon Costume" /><Card top={370} width={690} left={195} tilt={-2} />
  <div style={{position: "absolute", top: 1470, left: 160, right: 160, padding: "15px 20px", borderRadius: 18, background: "#79486a", textAlign: "center", color: cream, fontFamily: font, fontSize: 43, fontWeight: 950}}>EPIC · HALLOWEEN</div>
</AbsoluteFill>;

const Window: React.FC = () => <AbsoluteFill><Backdrop /><Label eyebrow="DATE-LIMITED DROPS" title="Halloween is here" /><Card top={390} width={595} left={243} />
  <div style={{position: "absolute", top: 1365, left: 90, right: 90, padding: "20px 25px", borderRadius: 25, background: "#fff0d9", color: "#40233a", textAlign: "center", fontFamily: font, fontWeight: 950, fontSize: 43}}>OCT 15 — NOV 15, 2026</div>
  <div style={{position: "absolute", top: 1480, left: 100, right: 100, textAlign: "center", color: cream, fontFamily: font, fontSize: 37, fontWeight: 800}}>Packs + free card claims</div>
</AbsoluteFill>;

const Closing: React.FC = () => <AbsoluteFill><Backdrop /><Label eyebrow="YOUR PICK" title="Spot the best detail" /><Card top={390} width={595} left={243} tilt={2} />
  <div style={{position: "absolute", top: 1390, left: 90, right: 90, padding: "18px 24px", borderRadius: 25, background: "#fff0d9", color: "#40233a", textAlign: "center", fontFamily: font, fontWeight: 950, fontSize: 38}}>Find @PurrrfolioBot in Telegram</div>
</AbsoluteFill>;

const BurnedCaption: React.FC = () => {
  const {fps} = useVideoConfig();
  const ms = useCurrentFrame() * 1000 / fps;
  const cue = captions.find((item) => ms >= item.startMs && ms < item.endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 160, left: 65, right: 65, padding: "14px 22px", borderRadius: 20, background: "#15162be8", color: "white", textAlign: "center", fontFamily: font, fontSize: 34, lineHeight: 1.18, fontWeight: 850}}>{cue.text}</div>;
};

export const DragonCostumeFriday: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = frame < 12 * fps ? <Opening /> : frame < 20 * fps ? <Reveal /> : frame < 26 * fps ? <Window /> : <Closing />;
  const opacity = interpolate(frame, [0, 15, 36 * fps - 20, 36 * fps - 1], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return <AbsoluteFill style={{opacity}}>
    <Audio src={staticFile("audio/generated/youtube-short-20261016-friday-01-music.wav")} volume={f => f >= 45 && f <= 915 ? 0.708 : 1} />
    <Sequence from={45}><Audio src={staticFile("audio/generated/youtube-short-20261016-friday-01-voice.wav")} /></Sequence>
    {scene}<BurnedCaption />
  </AbsoluteFill>;
};

export const DragonThumbnailReveal: React.FC = () => <AbsoluteFill><Backdrop /><Label eyebrow="HALLOWEEN" title="TINY DRAGON" top={290} /><Card top={550} width={670} left={205} />
  <div style={{position: "absolute", top: 1560, left: 135, right: 135, color: cream, textAlign: "center", fontFamily: font, fontWeight: 950, fontSize: 50}}>EPIC</div>
</AbsoluteFill>;

export const DragonThumbnailWindow: React.FC = () => <AbsoluteFill><Backdrop /><Label eyebrow="HALLOWEEN" title="DRAGON COSTUME" top={290} /><Card top={550} width={600} left={240} tilt={-4} />
  <div style={{position: "absolute", top: 1510, left: 105, right: 105, padding: 15, borderRadius: 24, background: "#fff0d9", color: "#40233a", textAlign: "center", fontFamily: font, fontWeight: 950, fontSize: 47}}>OCT 15 — NOV 15</div>
</AbsoluteFill>;
