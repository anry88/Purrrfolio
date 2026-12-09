import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261003-saturday-01/captions/en.json";

const navy = "#283247";
const cream = "#fff9ee";
const paper = "#f7eada";
const style: React.CSSProperties = {fontFamily: '"Avenir Next", Arial, sans-serif', color: navy};

const Card: React.FC<{id: string; x: number; y: number; w: number; rotation?: number}> = ({id, x, y, w, rotation = 0}) => <Img src={staticFile(`cards/${id}.png`)} style={{position: "absolute", left: x, top: y, width: w, height: w * 1.5, borderRadius: 24, transform: `rotate(${rotation}deg)`, boxShadow: "0 30px 65px #282d4459"}} />;

const Header: React.FC<{eyebrow: string; title: string; light?: boolean}> = ({eyebrow, title, light = false}) => <div style={{position: "absolute", top: 94, left: 86, right: 86, textAlign: "center", ...style, color: light ? cream : navy}}><div style={{fontSize: 29, fontWeight: 900, letterSpacing: 4, color: light ? "#ffe3a6" : "#ad7053"}}>PURRRFOLIO · FOOD COLLECTION</div><div style={{fontSize: 82, fontWeight: 950, lineHeight: 1.02, marginTop: 33}}>{title}</div><div style={{fontSize: 27, fontWeight: 850, marginTop: 22, letterSpacing: 3}}>{eyebrow}</div></div>;

const Split: React.FC = () => <AbsoluteFill style={{background: `linear-gradient(90deg, #f7d7a3 0%, #f8e9cd 49.8%, #263357 50%, #493d70 100%)`, ...style}}>
  <div style={{position: "absolute", top: 74, left: 95, right: 95, height: 290, background: cream, borderRadius: 28, boxShadow: "0 18px 44px #1c274255"}} />
  <Header eyebrow="TWO REAL CARD MOODS" title="Day or night?" />
  <Card id="donut" x={92} y={535} w={405} rotation={-4} />
  <Card id="moonlight-fondue" x={580} y={535} w={405} rotation={4} />
  <div style={{position: "absolute", top: 1215, width: "100%", display: "flex", justifyContent: "space-around", fontSize: 39, fontWeight: 950}}><span>DAY</span><span style={{color: cream}}>NIGHT</span></div>
</AbsoluteFill>;

const Day: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 28% 26%, #fff5d7, #f2c985 65%, #b87e59)", ...style}}>
  <Header eyebrow="COMMON · FOOD COLLECTION" title="Meet Donut" />
  <Card id="donut" x={240} y={390} w={600} />
  <div style={{position: "absolute", top: 1390, left: 116, right: 116, fontSize: 46, fontWeight: 900, textAlign: "center"}}>Sunshine and sprinkles</div>
</AbsoluteFill>;

const Night: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 70% 19%, #8a6ca2, #49395f 57%, #202c4e)", ...style}}>
  <Header eyebrow="EPIC · FOOD COLLECTION" title="Moonlight Fondue" light />
  <Card id="moonlight-fondue" x={240} y={390} w={600} />
  <div style={{position: "absolute", top: 1390, left: 116, right: 116, fontSize: 46, fontWeight: 900, textAlign: "center", color: cream}}>Lanterns after dark</div>
</AbsoluteFill>;

const Choice: React.FC = () => <AbsoluteFill style={{background: paper, ...style}}>
  <Header eyebrow="SAME COLLECTION · DIFFERENT MOODS" title="Which is yours?" />
  <Card id="donut" x={100} y={480} w={400} rotation={-3} />
  <Card id="moonlight-fondue" x={580} y={480} w={400} rotation={3} />
  <div style={{position: "absolute", top: 1160, left: 105, width: 390, textAlign: "center", fontSize: 38, fontWeight: 950}}>Donut · Common</div>
  <div style={{position: "absolute", top: 1160, left: 575, width: 390, textAlign: "center", fontSize: 38, fontWeight: 950}}>Moonlight Fondue · Epic</div>
</AbsoluteFill>;

const Cta: React.FC = () => <AbsoluteFill style={{background: "linear-gradient(#fff4df, #e8cfaa)", ...style}}>
  <Header eyebrow="KEEP YOUR CAT COLLECTION COZY" title="Your next cat awaits" />
  <Img src={staticFile("host/purrrfolio-anchor-outro.png")} style={{position: "absolute", left: 91, top: 430, width: 898, height: 510, objectFit: "cover", borderRadius: 29, boxShadow: "0 25px 50px #29344955"}} />
  <div style={{position: "absolute", top: 1070, left: 104, right: 104, background: navy, color: cream, padding: "35px 32px", borderRadius: 26, textAlign: "center", fontSize: 46, fontWeight: 950}}>Find @PurrrfolioBot in Telegram</div>
</AbsoluteFill>;

const BurnedCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = captions.find(({startMs, endMs}) => frame * 1000 / 30 >= startMs && frame * 1000 / 30 < endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 176, left: 78, right: 78, padding: "17px 25px", borderRadius: 22, background: "#162744ef", color: cream, fontFamily: '"Avenir Next", Arial, sans-serif', fontSize: 39, lineHeight: 1.16, fontWeight: 850, textAlign: "center", boxShadow: "0 12px 28px #17284366"}}>{cue.text}</div>;
};

export const TwoFoodMoodsVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scenes = [
    {start: 0, end: 145, view: <Split />},
    {start: 145, end: 350, view: <Day />},
    {start: 350, end: 610, view: <Night />},
    {start: 610, end: 790, view: <Choice />},
    {start: 790, end: 960, view: <Cta />},
  ];
  return <AbsoluteFill>
    <Audio src={staticFile("audio/generated/youtube-short-20261003-saturday-01-music.wav")} volume={(f) => f >= 60 && f <= 825 ? 0.708 : 1} />
    <Sequence from={60}><Audio src={staticFile("audio/generated/youtube-short-20261003-saturday-01-voice.wav")} /></Sequence>
    {scenes.map(({start, end, view}, i) => <AbsoluteFill key={i} style={{opacity: interpolate(frame, [start - 12, start, end - 12, end], [i === 0 ? 1 : 0, 1, 1, i === scenes.length - 1 ? 1 : 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>{view}</AbsoluteFill>)}
    <BurnedCaptions />
  </AbsoluteFill>;
};

export const SaturdayThumbnailSplit: React.FC = () => <Split />;

export const SaturdayThumbnailDetail: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 62% 22%, #735b85, #263454)", ...style}}>
  <div style={{position: "absolute", left: 80, right: 80, top: 270, textAlign: "center", color: cream, fontSize: 86, fontWeight: 950, lineHeight: 1.03}}>SAME COLLECTION?</div>
  <Card id="moonlight-fondue" x={175} y={495} w={730} />
  <div style={{position: "absolute", top: 1610, left: 160, right: 160, textAlign: "center", color: cream, fontSize: 37, fontWeight: 850}}>Donut has a night-time neighbor.</div>
</AbsoluteFill>;
