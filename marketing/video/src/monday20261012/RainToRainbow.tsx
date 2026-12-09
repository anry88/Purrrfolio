import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261012-monday-01/captions/en.json";

const ink = "#25364a";
const cream = "#fff8e9";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const rainy = staticFile("cards/rainy.png");
const rainbow = staticFile("cards/rainbow-chaser.png");

const Card: React.FC<{src: string; width: number; lift?: number}> = ({src, width, lift = 0}) => {
  const frame = useCurrentFrame();
  return <Img src={src} style={{width, height: width * 1.5, borderRadius: width * 0.035, objectFit: "cover", boxShadow: "0 25px 55px #15233f66", transform: `translateY(${Math.sin((frame + lift) / 45) * 5}px)`}} />;
};

const Title: React.FC<{eyebrow: string; title: string; top?: number}> = ({eyebrow, title, top = 145}) => <div style={{position: "absolute", top, left: 55, right: 55, textAlign: "center", color: ink, fontFamily: font}}>
  <div style={{fontSize: 31, fontWeight: 900, letterSpacing: 3, color: "#785b63"}}>{eyebrow}</div>
  <div style={{marginTop: 23, fontSize: 79, lineHeight: 1.02, fontWeight: 950}}>{title}</div>
</div>;

const Label: React.FC<{text: string; top?: number}> = ({text, top = 1455}) => <div style={{position: "absolute", top, left: 95, right: 95, borderRadius: 23, padding: "20px 25px", background: "#24334bea", color: cream, textAlign: "center", fontFamily: font, fontSize: 37, fontWeight: 850}}>{text}</div>;

const Scene: React.FC<{kind: "hook" | "rainy" | "rainbow" | "pair" | "outro"}> = ({kind}) => {
  const base = kind === "rainy" ? "linear-gradient(160deg,#c8dce7,#e7e1d8 72%,#d7d7cf)" : kind === "rainbow" ? "linear-gradient(160deg,#ead8ed,#ffeac5 68%,#d5e7da)" : "linear-gradient(145deg,#b7d3df,#f7e4ca 52%,#e4d5e9)";
  if (kind === "hook") return <AbsoluteFill style={{background: base}}><Title eyebrow="WEATHER & SEASONS · REAL CARDS" title="Rain or rainbow?" /><div style={{position: "absolute", top: 440, left: 50, display: "flex", gap: 35}}><Card src={rainy} width={472} /><Card src={rainbow} width={472} lift={30} /></div><Label text="Two moods. One collection." top={1250} /></AbsoluteFill>;
  if (kind === "rainy") return <AbsoluteFill style={{background: base}}><Title eyebrow="THE COZY DRIZZLE" title="Rainy · Rare" /><div style={{position: "absolute", left: 205, top: 355}}><Card src={rainy} width={670} /></div><Label text="Soft skies, warm paws" /></AbsoluteFill>;
  if (kind === "rainbow") return <AbsoluteFill style={{background: base}}><Title eyebrow="THE COLOR AFTER" title="Rainbow Chaser · Epic" /><div style={{position: "absolute", left: 205, top: 355}}><Card src={rainbow} width={670} /></div><Label text="Follow the color" /></AbsoluteFill>;
  if (kind === "pair") return <AbsoluteFill style={{background: base}}><Title eyebrow="WEATHER & SEASONS COLLECTION" title="Which would you keep?" /><div style={{position: "absolute", top: 540, left: 65, display: "flex", gap: 40}}><Card src={rainy} width={455} /><Card src={rainbow} width={455} lift={20} /></div><div style={{position: "absolute", top: 1270, left: 68, right: 68, display: "flex", justifyContent: "space-around", color: ink, fontFamily: font, fontWeight: 950, fontSize: 37}}><span>Rainy · Rare</span><span>Rainbow Chaser · Epic</span></div><Label text="Available all year" top={1400} /></AbsoluteFill>;
  return <AbsoluteFill style={{background: "linear-gradient(145deg,#2a4a61,#73586f 58%,#bc916f)"}}><div style={{position: "absolute", top: 295, left: 105, right: 105, color: cream, textAlign: "center", fontFamily: font, fontSize: 86, lineHeight: 1.04, fontWeight: 950}}>Your gallery,<br/>your weather.</div><div style={{position: "absolute", top: 640, left: 122, display: "flex", gap: 58}}><Card src={rainy} width={390} /><Card src={rainbow} width={390} lift={20} /></div><div style={{position: "absolute", top: 1365, left: 100, right: 100, padding: "25px 20px", borderRadius: 22, background: cream, color: ink, fontFamily: font, fontSize: 48, fontWeight: 950, textAlign: "center"}}>Find @PurrrfolioBot in Telegram</div></AbsoluteFill>;
};

const BurnedCaption: React.FC = () => {
  const ms = useCurrentFrame() * 1000 / 30;
  const cue = captions.find((item) => ms >= item.startMs && ms < item.endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 230, left: 80, right: 80, background: "#14233de9", color: "white", borderRadius: 18, padding: "13px 22px", textAlign: "center", fontFamily: font, fontSize: 35, lineHeight: 1.16, fontWeight: 850}}>{cue.text}</div>;
};

export const RainToRainbow: React.FC = () => {
  const frame = useCurrentFrame();
  const kind = frame < 165 ? "hook" : frame < 300 ? "rainy" : frame < 435 ? "rainbow" : frame < 615 ? "pair" : "outro";
  const opacity = interpolate(frame, [0, 18, 879, 899], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return <AbsoluteFill style={{opacity}}><Audio src={staticFile("audio/generated/youtube-short-20261012-monday-01-music.wav")} volume={f => f >= 60 && f <= 702 ? 0.708 : 1} /><Sequence from={60}><Audio src={staticFile("audio/generated/youtube-short-20261012-monday-01-voice.wav")} /></Sequence><Scene kind={kind} /><BurnedCaption /></AbsoluteFill>;
};

export const RainThumbnailSplit: React.FC = () => <AbsoluteFill style={{background: "linear-gradient(145deg,#aecfdd,#f8e3c7 52%,#e4c4e9)"}}><Title eyebrow="TWO REAL WEATHER CARDS" title="RAIN OR RAINBOW?" top={330} /><div style={{position: "absolute", top: 525, left: 65, display: "flex", gap: 40}}><Card src={rainy} width={455} /><Card src={rainbow} width={455} /></div><Label text="Rare  ↔  Epic" top={1370} /></AbsoluteFill>;

export const RainThumbnailPoster: React.FC = () => <AbsoluteFill style={{background: "linear-gradient(145deg,#576b81,#e6bfd9 50%,#f4d99c)"}}><Title eyebrow="WEATHER & SEASONS" title="AFTER THE RAIN" top={330} /><div style={{position: "absolute", top: 490, left: 205}}><Card src={rainbow} width={670} /></div><Label text="Rainbow Chaser · Epic" top={1480} /></AbsoluteFill>;
