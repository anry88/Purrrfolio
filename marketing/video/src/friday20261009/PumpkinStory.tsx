import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261009-friday-01/captions/en.json";

const cream = "#fff8e9";
const ink = "#24354d";
const orange = "#e58b42";
const font = '"Avenir Next", Arial, sans-serif';
const card = staticFile("cards/pumpkin-grower.png");

const Background: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 55% 33%, #efb776, #a96d53 47%, #455876 100%)"}}><div style={{position: "absolute", inset: 48, border: "2px solid #fff2d488", borderRadius: 42}} /></AbsoluteFill>;

const Text: React.FC<{eyebrow?: string; title: string; top?: number}> = ({eyebrow, title, top = 220}) => <div style={{position: "absolute", top, left: 75, right: 75, color: cream, fontFamily: font, textAlign: "center", textShadow: "0 5px 20px #27344c88"}}>{eyebrow && <div style={{fontSize: 29, letterSpacing: 4, fontWeight: 900, color: "#ffe2a6"}}>{eyebrow}</div>}<div style={{fontSize: 76, lineHeight: 1.05, fontWeight: 950, marginTop: 20}}>{title}</div></div>;

const Detail: React.FC<{kind: "pumpkin" | "cat"}> = ({kind}) => {
  const frame = useCurrentFrame();
  const pumpkin = kind === "pumpkin";
  const zoom = interpolate(frame, [0, 165], [1.08, 1.18], {extrapolateRight: "clamp"});
  return <AbsoluteFill><Background /><div style={{position: "absolute", top: 460, left: 95, width: 890, height: 850, overflow: "hidden", borderRadius: 40, border: "8px solid #fff0cc", boxShadow: "0 30px 80px #27344c99"}}><Img src={card} style={{position: "absolute", width: 1024 * zoom, height: 1536 * zoom, left: pumpkin ? -140 : -125, top: pumpkin ? -545 : -230}} /></div><Text eyebrow={pumpkin ? "LITTLE GARDEN MYSTERY" : "MEET THE GARDENER"} title={pumpkin ? "Why the tape?" : "One proud smile."} /><div style={{position: "absolute", top: 1380, left: 135, right: 135, textAlign: "center", color: cream, fontFamily: font, fontSize: 36, fontWeight: 800}}>{pumpkin ? "Look closely at the pumpkin" : "Autumn leaves. Cozy cottage."}</div></AbsoluteFill>;
};

const CardReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, 20], [90, 0], {extrapolateRight: "clamp"});
  const opacity = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: "clamp"});
  return <AbsoluteFill><Background /><Text eyebrow="REAL PURRRFOLIO CARD" title="Pumpkin Grower" top={155} /><Img src={card} style={{position: "absolute", width: 750, height: 1125, objectFit: "contain", left: 165, top: 435, borderRadius: 25, boxShadow: "0 30px 80px #27344c99", transform: `translateY(${rise}px)`, opacity}} /><div style={{position: "absolute", top: 1585, left: 350, right: 350, borderRadius: 90, background: "#b7d5f5", color: ink, textAlign: "center", padding: "13px 0", fontFamily: font, fontWeight: 950, letterSpacing: 3, fontSize: 32}}>RARE</div></AbsoluteFill>;
};

const Question: React.FC = () => <AbsoluteFill><Background /><Text eyebrow="YOUR TURN" title="Name the pumpkin" top={190} /><Img src={card} style={{position: "absolute", left: 170, top: 500, width: 740, height: 1110, objectFit: "contain", borderRadius: 24, boxShadow: "0 30px 70px #27344c99"}} /></AbsoluteFill>;

const Outro: React.FC = () => <AbsoluteFill style={{background: "linear-gradient(#fff2d9,#dfbfaa)"}}><div style={{position: "absolute", top: 210, left: 70, right: 70, color: ink, fontFamily: font, fontSize: 74, fontWeight: 950, lineHeight: 1.05, textAlign: "center"}}>Find your cozy cat</div><Img src={card} style={{position: "absolute", top: 480, left: 310, width: 460, height: 690, objectFit: "contain", borderRadius: 20, boxShadow: "0 20px 55px #35466477"}} /><div style={{position: "absolute", top: 1240, left: 100, right: 100, borderRadius: 28, background: ink, padding: "30px 20px", color: cream, fontFamily: font, fontSize: 43, fontWeight: 900, textAlign: "center"}}>Find @PurrrfolioBot in Telegram</div></AbsoluteFill>;

const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = captions.find((c) => frame * 1000 / 30 >= c.startMs && frame * 1000 / 30 < c.endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 125, left: 65, right: 65, borderRadius: 21, background: "#1b2a42ed", color: cream, padding: "18px 24px", fontFamily: font, fontSize: 35, fontWeight: 850, lineHeight: 1.16, textAlign: "center"}}>{cue.text}</div>;
};

export const PumpkinStory: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = frame < 135 ? <Detail kind="pumpkin" /> : frame < 270 ? <Detail kind="cat" /> : frame < 525 ? <CardReveal /> : frame < 600 ? <Question /> : <Outro />;
  return <AbsoluteFill><Audio src={staticFile("audio/generated/youtube-short-20261009-friday-01-music.wav")} volume={(f) => f >= 60 && f <= 675 ? 0.708 : 1} /><Sequence from={60}><Audio src={staticFile("audio/generated/youtube-short-20261009-friday-01-voice.wav")} /></Sequence>{scene}<CaptionBar /></AbsoluteFill>;
};

export const PumpkinThumbnailDetail: React.FC = () => <AbsoluteFill><Background /><Text title="WHY THE TAPE?" top={310} /><div style={{position: "absolute", top: 670, left: 120, width: 840, height: 710, border: "8px solid #fff0cc", borderRadius: 38, overflow: "hidden", boxShadow: "0 24px 60px #24354d99"}}><Img src={card} style={{position: "absolute", width: 1030, height: 1545, left: -120, top: -525}} /></div></AbsoluteFill>;

export const PumpkinThumbnailPoster: React.FC = () => <AbsoluteFill><Background /><Text title="PUMPKIN GROWER" top={270} /><Img src={card} style={{position: "absolute", top: 575, left: 200, width: 680, height: 1020, objectFit: "contain", borderRadius: 26, boxShadow: "0 28px 75px #24354d99"}} /><div style={{position: "absolute", top: 1610, left: 375, width: 330, borderRadius: 90, background: orange, color: ink, padding: "13px 0", fontFamily: font, fontSize: 37, fontWeight: 950, textAlign: "center"}}>RARE CARD</div></AbsoluteFill>;
