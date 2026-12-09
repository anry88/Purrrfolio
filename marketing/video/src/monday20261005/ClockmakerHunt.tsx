import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261005-monday-01/captions/en.json";

const ink = "#273248";
const cream = "#fff8e9";
const gold = "#f1c175";
const font = '"Avenir Next", Arial, sans-serif';
const art = staticFile("cards/clockmaker.png");

const Heading: React.FC<{top: string; main: string; dark?: boolean}> = ({top, main, dark = false}) => <div style={{position: "absolute", top: 90, left: 72, right: 72, textAlign: "center", fontFamily: font, color: dark ? ink : cream}}><div style={{fontSize: 27, fontWeight: 900, letterSpacing: 3, color: dark ? "#976238" : gold}}>{top}</div><div style={{fontSize: 78, lineHeight: 1.02, fontWeight: 950, marginTop: 25}}>{main}</div></div>;

const ArtWindow: React.FC<{left: number; top: number; label: string; markerX: number; markerY: number}> = ({left, top, label, markerX, markerY}) => <>
  <div style={{position: "absolute", left: 140, top: 460, width: 800, height: 850, overflow: "hidden", borderRadius: 32, border: `8px solid ${gold}`, boxShadow: "0 32px 70px #0e193f99"}}>
    <Img src={art} style={{position: "absolute", width: 1300, height: 1950, left, top}} />
    <div style={{position: "absolute", left: markerX, top: markerY, width: 130, height: 130, border: "8px solid #fff5c1", borderRadius: "50%", boxShadow: "0 0 0 6px #7a3c2b99, 0 0 30px #fff2a9"}} />
  </div>
  <div style={{position: "absolute", top: 1360, left: 150, right: 150, padding: "22px 28px", borderRadius: 20, background: cream, color: ink, textAlign: "center", fontFamily: font, fontSize: 38, fontWeight: 900}}>{label}</div>
</>;

const Scene: React.FC<{kind: "hook" | "bench" | "shelf" | "craft" | "reveal" | "outro"}> = ({kind}) => {
  if (kind === "outro") return <AbsoluteFill style={{background: "linear-gradient(#fff0d7,#ddc5a6)"}}><Heading top="PURRRFOLIO · PROFESSIONS" main="What did you spot?" dark /><Img src={staticFile("host/purrrfolio-anchor-outro.png")} style={{position: "absolute", left: 100, top: 470, width: 880, height: 520, objectFit: "cover", borderRadius: 28}} /><div style={{position: "absolute", top: 1120, left: 100, right: 100, borderRadius: 25, padding: 28, color: cream, background: ink, fontFamily: font, fontSize: 45, textAlign: "center", fontWeight: 900}}>Find @PurrrfolioBot in Telegram</div></AbsoluteFill>;
  return <AbsoluteFill style={{background: "radial-gradient(circle at 50% 20%,#7a5160,#313b5a 65%,#1d293f)", overflow: "hidden"}}>
    {kind === "hook" && <><Heading top="A REAL CARD DETAIL HUNT" main="Find two tiny mice" /><Img src={art} style={{position: "absolute", left: 215, top: 380, width: 650, height: 975, borderRadius: 24, boxShadow: "0 28px 65px #0e193f99"}} /><div style={{position: "absolute", top: 1400, left: 110, right: 110, textAlign: "center", fontFamily: font, fontSize: 41, fontWeight: 900, color: cream}}>Watch the workbench and shelf</div></>}
    {kind === "bench" && <><Heading top="DETAIL 01" main="By the workbench" /><ArtWindow left={0} top={-720} label="The first clockwork mouse" markerX={225} markerY={355} /></>}
    {kind === "shelf" && <><Heading top="DETAIL 02" main="High on the shelf" /><ArtWindow left={-650} top={35} label="And a second one up here" markerX={425} markerY={350} /></>}
    {kind === "craft" && <><Heading top="CLOCKMAKER'S WORKSHOP" main="Gears and moonlight" /><ArtWindow left={-450} top={-330} label="A tiny world inside one card" markerX={350} markerY={470} /></>}
    {kind === "reveal" && <><Heading top="PROFESSIONS COLLECTION" main="Clockmaker · Mythic" /><Img src={art} style={{position: "absolute", left: 195, top: 360, width: 690, height: 1035, borderRadius: 24, boxShadow: "0 28px 65px #0e193f99"}} /><div style={{position: "absolute", top: 1450, left: 150, right: 150, color: cream, textAlign: "center", fontFamily: font, fontSize: 38, fontWeight: 850}}>Which detail did you find first?</div></>}
  </AbsoluteFill>;
};

const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = captions.find(c => frame * 1000 / 30 >= c.startMs && frame * 1000 / 30 < c.endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 160, left: 75, right: 75, color: cream, background: "#14223cee", padding: "17px 24px", borderRadius: 20, fontFamily: font, fontSize: 37, fontWeight: 850, textAlign: "center", lineHeight: 1.15}}>{cue.text}</div>;
};

export const ClockmakerHunt: React.FC = () => {
  const frame = useCurrentFrame();
  const kind = frame < 126 ? "hook" : frame < 210 ? "bench" : frame < 330 ? "shelf" : frame < 420 ? "craft" : frame < 600 ? "reveal" : "outro";
  return <AbsoluteFill><Audio src={staticFile("audio/generated/youtube-short-20261005-monday-01-music.wav")} volume={f => f >= 60 && f <= 690 ? 0.708 : 1} /><Sequence from={60}><Audio src={staticFile("audio/generated/youtube-short-20261005-monday-01-voice.wav")} /></Sequence><Scene kind={kind} /><CaptionBar /></AbsoluteFill>;
};

export const ClockmakerThumbnailPoster: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 50% 20%,#a65868,#24334d)", color: cream, fontFamily: font}}><div style={{position: "absolute", top: 325, left: 100, right: 100, textAlign: "center", fontSize: 83, fontWeight: 950, lineHeight: 1}}>FIND TWO MICE</div><Img src={art} style={{position: "absolute", left: 190, top: 485, width: 700, height: 1050, borderRadius: 23, boxShadow: "0 28px 65px #0e193f99"}} /></AbsoluteFill>;

export const ClockmakerThumbnailDetail: React.FC = () => <AbsoluteFill style={{background: "linear-gradient(#314165,#803f4f)", color: cream, fontFamily: font}}><div style={{position: "absolute", top: 320, left: 80, right: 80, textAlign: "center", fontSize: 85, fontWeight: 950, lineHeight: 1}}>SPOT THE MOUSE</div><div style={{position: "absolute", left: 120, top: 500, width: 840, height: 870, overflow: "hidden", borderRadius: 32, border: `10px solid ${gold}`}}><Img src={art} style={{position: "absolute", width: 1420, height: 2130, left: 130, top: -775}} /></div><div style={{position: "absolute", top: 1430, left: 100, right: 100, textAlign: "center", color: gold, fontSize: 39, fontWeight: 850}}>A Clockmaker card detail</div></AbsoluteFill>;
