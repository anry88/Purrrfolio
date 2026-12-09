import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261007-wednesday-01/captions/en.json";

const ink = "#263249";
const cream = "#fff8e9";
const gold = "#f4c885";
const font = '"Avenir Next", Arial, sans-serif';
const jobs = [
  {name: "Barista", rarity: "COMMON", image: "barista.png", color: "#87a985"},
  {name: "Gardener", rarity: "UNCOMMON", image: "gardener.png", color: "#83b8a1"},
  {name: "Doctor", rarity: "RARE", image: "doctor.png", color: "#7a9ecc"},
  {name: "Baker", rarity: "EPIC", image: "baker.png", color: "#ab85c4"},
  {name: "Royal Architect", rarity: "LEGENDARY", image: "royal-architect.png", color: "#ddb76e"},
  {name: "Clockmaker", rarity: "MYTHIC", image: "clockmaker.png", color: "#d783a1"},
] as const;

const Background: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 50% 18%, #855e69, #3c4a63 57%, #233047)", overflow: "hidden"}}><div style={{position: "absolute", inset: 45, border: `2px solid ${gold}55`, borderRadius: 44}} /><div style={{position: "absolute", left: -100, right: -100, bottom: 120, height: 330, background: "linear-gradient(transparent,#121d32aa)"}} /></AbsoluteFill>;

const Header: React.FC<{eyebrow: string; title: string}> = ({eyebrow, title}) => <div style={{position: "absolute", top: 145, left: 80, right: 80, textAlign: "center", fontFamily: font, color: cream}}><div style={{fontSize: 28, letterSpacing: 4, fontWeight: 900, color: gold}}>{eyebrow}</div><div style={{fontSize: 70, fontWeight: 950, lineHeight: 1.06, marginTop: 21}}>{title}</div></div>;

const Pair: React.FC<{left: number; right: number; index: number}> = ({left, right, index}) => {
  const frame = useCurrentFrame() - (index === 1 ? 165 : index === 2 ? 375 : 570);
  const cards = [jobs[left], jobs[right]];
  return <AbsoluteFill><Background /><Header eyebrow={`PROFESSIONS · PAIR ${index}`} title={`${cards[0].rarity}  →  ${cards[1].rarity}`} />
    <div style={{position: "absolute", top: 465, left: 68, right: 68, display: "flex", gap: 24}}>{cards.map((card, i) => {
      const opacity = interpolate(frame, [0 + i * 9, 15 + i * 9], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      const rise = interpolate(frame, [0 + i * 9, 18 + i * 9], [55, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
      return <div key={card.name} style={{width: 460, transform: `translateY(${rise}px)`, opacity, textAlign: "center", fontFamily: font}}><div style={{background: `${card.color}70`, padding: 14, borderRadius: 27, border: `4px solid ${card.color}`, boxShadow: "0 26px 70px #14203688"}}><Img src={staticFile(`cards/${card.image}`)} style={{width: 424, height: 636, objectFit: "cover", borderRadius: 16}} /></div><div style={{fontSize: card.name.length > 12 ? 36 : 47, fontWeight: 900, color: cream, marginTop: 32, whiteSpace: "nowrap"}}>{card.name}</div><div style={{display: "inline-block", marginTop: 15, borderRadius: 100, padding: "8px 26px", fontSize: 27, fontWeight: 950, letterSpacing: 1.5, color: ink, background: card.color}}>{card.rarity}</div></div>;
    })}</div>
    <div style={{position: "absolute", top: 1510, left: 100, right: 100, textAlign: "center", color: gold, fontFamily: font, fontSize: 35, fontWeight: 800}}>Real cards · weighted draws</div>
  </AbsoluteFill>;
};

const Hook: React.FC = () => <AbsoluteFill><Background /><Header eyebrow="A CAT TOWN AT WORK" title="Six jobs. Six rarities." /><div style={{position: "absolute", left: 165, top: 530, display: "flex", gap: 55}}><Img src={staticFile("cards/barista.png")} style={{width: 350, height: 525, borderRadius: 18, boxShadow: "0 25px 60px #18213799", transform: "rotate(-8deg)"}} /><Img src={staticFile("cards/clockmaker.png")} style={{width: 350, height: 525, borderRadius: 18, boxShadow: "0 25px 60px #18213799", transform: "rotate(8deg)"}} /></div><div style={{position: "absolute", top: 1250, left: 110, right: 110, textAlign: "center", fontFamily: font, fontSize: 40, color: cream, fontWeight: 850}}>From Barista to Clockmaker</div></AbsoluteFill>;

const Roster: React.FC = () => <AbsoluteFill><Background /><Header eyebrow="ONE REAL COLLECTION" title="Which job is yours?" /><div style={{position: "absolute", left: 105, right: 105, top: 510, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18}}>{jobs.map((card) => <div key={card.name} style={{display: "flex", alignItems: "center", background: "#fff8e9ee", borderRadius: 18, padding: 14, gap: 16, minHeight: 160, boxShadow: "0 12px 35px #17223855"}}><Img src={staticFile(`cards/${card.image}`)} style={{width: 98, height: 147, borderRadius: 8}} /><div style={{fontFamily: font, color: ink}}><div style={{fontSize: card.name.length > 12 ? 24 : 30, fontWeight: 900, lineHeight: 1.1}}>{card.name}</div><div style={{fontSize: 18, fontWeight: 950, color: card.color, marginTop: 12, letterSpacing: 1}}>{card.rarity}</div></div></div>)}</div><div style={{position: "absolute", top: 1180, left: 120, right: 120, textAlign: "center", color: cream, fontFamily: font, fontSize: 36, fontWeight: 800, lineHeight: 1.2}}>Examples from Professions.<br />Individual pack draws vary.</div></AbsoluteFill>;

const Outro: React.FC = () => <AbsoluteFill style={{background: "linear-gradient(#fff0db,#d9c3ad)"}}><div style={{position: "absolute", top: 295, left: 70, right: 70, textAlign: "center", fontFamily: font, fontSize: 74, fontWeight: 950, color: ink}}>Pick your cat job</div><Img src={staticFile("host/purrrfolio-anchor-outro.png")} style={{position: "absolute", left: 90, top: 540, width: 900, height: 540, objectFit: "cover", borderRadius: 30, boxShadow: "0 25px 50px #46516a66"}} /><div style={{position: "absolute", top: 1180, left: 95, right: 95, borderRadius: 25, padding: "27px 23px", textAlign: "center", color: cream, background: ink, fontFamily: font, fontSize: 43, fontWeight: 900}}>Find @PurrrfolioBot in Telegram</div></AbsoluteFill>;

const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = captions.find((c) => frame * 1000 / 30 >= c.startMs && frame * 1000 / 30 < c.endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", left: 70, right: 70, bottom: 140, borderRadius: 20, padding: "17px 22px", background: "#17223eec", color: cream, textAlign: "center", fontFamily: font, fontSize: 35, fontWeight: 850, lineHeight: 1.15}}>{cue.text}</div>;
};

export const SixJobs: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = frame < 165 ? <Hook /> : frame < 375 ? <Pair left={0} right={1} index={1} /> : frame < 570 ? <Pair left={2} right={3} index={2} /> : frame < 765 ? <Pair left={4} right={5} index={3} /> : frame < 930 ? <Roster /> : <Outro />;
  return <AbsoluteFill><Audio src={staticFile("audio/generated/youtube-short-20261007-wednesday-01-music.wav")} volume={(f) => f >= 60 && f <= 1057 ? 0.708 : 1} /><Sequence from={60}><Audio src={staticFile("audio/generated/youtube-short-20261007-wednesday-01-voice.wav")} /></Sequence>{scene}<CaptionBar /></AbsoluteFill>;
};

export const SixJobsThumbnailPoster: React.FC = () => <AbsoluteFill><Background /><div style={{position: "absolute", top: 345, left: 80, right: 80, textAlign: "center", fontFamily: font, fontSize: 87, fontWeight: 950, color: cream, lineHeight: 1}}>SIX CAT JOBS</div><div style={{position: "absolute", left: 110, top: 545, display: "grid", gridTemplateColumns: "repeat(3, 260px)", gap: 28}}>{jobs.map((card) => <Img key={card.name} src={staticFile(`cards/${card.image}`)} style={{width: 260, height: 390, borderRadius: 14, border: `5px solid ${card.color}`, boxShadow: "0 14px 30px #111a2a88"}} />)}</div></AbsoluteFill>;

export const SixJobsThumbnailDuel: React.FC = () => <AbsoluteFill><Background /><div style={{position: "absolute", top: 325, left: 70, right: 70, textAlign: "center", fontFamily: font, fontSize: 76, fontWeight: 950, color: cream, lineHeight: 1}}>LEGENDARY<br />OR MYTHIC?</div><Img src={staticFile("cards/royal-architect.png")} style={{position: "absolute", left: 120, top: 640, width: 390, height: 585, transform: "rotate(-7deg)", borderRadius: 19, boxShadow: "0 24px 50px #111b3088"}} /><Img src={staticFile("cards/clockmaker.png")} style={{position: "absolute", left: 570, top: 640, width: 390, height: 585, transform: "rotate(7deg)", borderRadius: 19, boxShadow: "0 24px 50px #111b3088"}} /><div style={{position: "absolute", top: 1320, left: 90, right: 90, textAlign: "center", fontFamily: font, fontSize: 36, color: gold, fontWeight: 900}}>Two Professions cards</div></AbsoluteFill>;
