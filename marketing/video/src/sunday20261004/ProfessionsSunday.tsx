import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import captions from "../../../runs/youtube-full-20261004-sunday-01/captions/en.json";

const navy = "#1b2942";
const cream = "#fff6e5";
const gold = "#edb65a";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const cards = [
  { id: "barista", name: "Barista", rarity: "COMMON", color: "#8eb18b" },
  { id: "gardener", name: "Gardener", rarity: "UNCOMMON", color: "#8fc3ab" },
  { id: "doctor", name: "Doctor", rarity: "RARE", color: "#8dbadd" },
  { id: "baker", name: "Baker", rarity: "EPIC", color: "#bb9cda" },
  { id: "royal-architect", name: "Royal Architect", rarity: "LEGENDARY", color: "#ecc27a" },
  { id: "clockmaker", name: "Clockmaker", rarity: "MYTHIC", color: "#ea9a9b" },
];
const allIds = ["barista", "postcat", "florist", "gardener", "mechanic", "chef", "doctor", "detective", "firefighter", "lighthouse-keeper", "baker", "librarian", "clockmaker", "tailor", "teacher", "carpenter", "veterinarian", "scientist", "conductor", "royal-architect"];

const Host = ({ image, opacity = 1 }: { image: string; opacity?: number }) => (
  <Img src={staticFile(`host/${image}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity }} />
);

const Card = ({ id, name, rarity, color, width = 250 }: { id: string; name: string; rarity: string; color: string; width?: number }) => (
  <div style={{ width, textAlign: "center", flexShrink: 0 }}>
    <Img src={staticFile(`cards/${id}.png`)} style={{ width, height: width * 1.5, objectFit: "cover", borderRadius: 20, border: `7px solid ${color}`, boxShadow: "0 18px 30px #10172c80" }} />
    <div style={{ fontSize: width > 240 ? 27 : 23, fontWeight: 900, marginTop: 9 }}>{name}</div>
    <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: 2, color }}>{rarity}</div>
  </div>
);

const Header = ({ label }: { label: string }) => (
  <div style={{ position: "absolute", top: 34, left: 54, color: gold, fontSize: 24, fontWeight: 900, letterSpacing: 3, textShadow: "0 2px 10px #10172c" }}>🐾 SUNDAY PAWCAST  ·  {label}</div>
);

const Captions = () => {
  const frame = useCurrentFrame();
  const cue = captions.find((caption) => frame >= Math.floor(caption.startMs * 30 / 1000) && frame < Math.ceil(caption.endMs * 30 / 1000));
  if (!cue) return null;
  return <div style={{ position: "absolute", bottom: 42, left: 195, right: 195, textAlign: "center" }}>
    <span style={{ display: "inline-block", maxWidth: 1380, background: "#101828e8", borderRadius: 20, padding: "13px 28px", color: "white", fontSize: 34, lineHeight: 1.2, fontWeight: 700, boxShadow: "0 10px 30px #10172c70" }}>{cue.text}</span>
  </div>;
};

export const ProfessionsSunday: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / 30;
  return <AbsoluteFill style={{ background: navy, color: cream, fontFamily: font, overflow: "hidden" }}>
    <Audio src={staticFile("audio/generated/youtube-full-20261004-sunday-01-music.wav")} volume={(f) => f < 90 || f > 2440 ? 1 : 0.708} />
    <Sequence from={90}><Audio src={staticFile("audio/generated/youtube-full-20261004-sunday-01-narration.wav")} /></Sequence>
    {sec < 15 && <AbsoluteFill>
      <Host image="purrrfolio-anchor.png" />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #1b2942f2 0%, #1b2942b0 42%, transparent 70%)" }} />
      <Header label="THE TOWN AT WORK" />
      <div style={{ position: "absolute", left: 93, top: 245, width: 720 }}>
        <div style={{ fontSize: 94, fontWeight: 950, lineHeight: .95 }}>20 CAT<br/>PROFESSIONS</div>
        <div style={{ fontSize: 36, color: gold, marginTop: 30, fontWeight: 750 }}>One collection. Many little crafts.</div>
      </div>
    </AbsoluteFill>}
    {sec >= 15 && sec < 30 && <AbsoluteFill style={{ background: "linear-gradient(130deg,#233c55,#765a47)" }}>
      <Header label="MEET THE COLLECTION" />
      <div style={{ position: "absolute", top: 115, left: 76, fontSize: 55, fontWeight: 900 }}>A little town at work</div>
      <div style={{ position: "absolute", top: 225, left: 75, right: 75, display: "flex", justifyContent: "space-between", gap: 18 }}>{cards.slice(0, 4).map((c) => <Card key={c.id} {...c} width={310} />)}</div>
      <div style={{ position: "absolute", top: 145, right: 78, fontSize: 26, color: gold, fontWeight: 800 }}>CATALOG EXAMPLES · NO GUARANTEED PULL</div>
    </AbsoluteFill>}
    {sec >= 30 && sec < 51 && <AbsoluteFill style={{ background: "radial-gradient(circle at 55% 30%,#a4744b,#233b51 65%,#1b2942)" }}>
      <Header label="RARITY & PACKS" />
      <div style={{ position: "absolute", top: 155, left: 83, display: "flex", gap: 45 }}><Card {...cards[4]} width={320}/><Card {...cards[5]} width={320}/></div>
      <div style={{ position: "absolute", top: 210, right: 78, width: 730, padding: "34px 44px", borderRadius: 34, background: "#fff6e9ed", color: navy, boxShadow: "0 18px 55px #10172c77" }}>
        <div style={{ fontSize: 32, color: "#a66431", fontWeight: 900, letterSpacing: 2 }}>FLUFFY PACK</div>
        <div style={{ fontSize: 68, fontWeight: 950, lineHeight: 1.02, marginTop: 14 }}>3 weighted draws</div>
        <div style={{ fontSize: 31, marginTop: 29, lineHeight: 1.28 }}>Real rarities. Individual results vary.</div>
        <div style={{ fontSize: 27, marginTop: 30, color: "#46566b" }}>Free single card when your timer is ready.</div>
      </div>
    </AbsoluteFill>}
    {sec >= 51 && sec < 73 && <AbsoluteFill style={{ background: "linear-gradient(115deg,#1b2942,#416159)" }}>
      <Host image="purrrfolio-anchor-mechanics.png" opacity={0.26} />
      <div style={{ position: "absolute", inset: 0, background: "#1b2942a0" }} />
      <Header label="THE COLLECTION LEDGER" />
      <div style={{ position: "absolute", left: 75, top: 145, width: 590 }}>
        <div style={{ fontSize: 73, fontWeight: 950, lineHeight: 1 }}>ALL 20<br/>JOBS</div>
        <div style={{ marginTop: 45, fontSize: 31, lineHeight: 1.3 }}>No month or group-only restriction on Professions cards.</div>
        <div style={{ marginTop: 40, background: cream, color: navy, borderRadius: 23, padding: "23px 30px", fontSize: 34, fontWeight: 900 }}>Complete the set → 1 free pack</div>
      </div>
      <div style={{ position: "absolute", left: 735, right: 70, top: 130, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 14 }}>
        {allIds.map((id) => <Img key={id} src={staticFile(`cards/${id}.png`)} style={{ width: 96, height: 144, objectFit: "cover", borderRadius: 8, boxShadow: "0 8px 18px #10172c99" }} />)}
      </div>
      <div style={{ position: "absolute", right: 80, top: 526, width: 1020, fontSize: 25, textAlign: "right", color: "#f4d69f" }}>The gallery tracks which cards you have and which are still missing.</div>
    </AbsoluteFill>}
    {sec >= 73 && <AbsoluteFill>
      <Host image="purrrfolio-anchor-outro.png" />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#1b2942ee 0%,#1b2942b0 42%,transparent 72%)" }} />
      <Header label="UNTIL NEXT SUNDAY" />
      <div style={{ position: "absolute", top: 250, left: 90, width: 760 }}>
        <div style={{ fontSize: 77, fontWeight: 950, lineHeight: 1 }}>WHICH JOB<br/>WOULD YOU FIND?</div>
        <div style={{ marginTop: 40, fontSize: 38, color: gold, fontWeight: 800 }}>Find @PurrrfolioBot in Telegram</div>
      </div>
    </AbsoluteFill>}
    <Captions />
  </AbsoluteFill>;
};

const thumbBase: React.CSSProperties = { fontFamily: font, background: navy, color: cream };
export const ProfessionsThumbnailTown: React.FC = () => <AbsoluteFill style={thumbBase}>
  <Host image="purrrfolio-anchor.png" />
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#1b2942ed 0%,#1b2942aa 46%,#1b2942a8 100%)" }} />
  <div style={{ position: "absolute", top: 50, left: 50, color: gold, fontSize: 24, fontWeight: 900, letterSpacing: 3 }}>SUNDAY PAWCAST</div>
  <div style={{ position: "absolute", top: 205, left: 48, fontSize: 82, fontWeight: 950, lineHeight: .94 }}>TWENTY<br/>CAT JOBS</div>
  <div style={{ position: "absolute", top: 100, right: 38, display: "flex", gap: 16, transform: "rotate(-3deg)" }}>{[cards[0],cards[3],cards[5]].map(c => <Img key={c.id} src={staticFile(`cards/${c.id}.png`)} style={{ width: 176, height: 264, objectFit: "cover", borderRadius: 12, border: `5px solid ${c.color}`, boxShadow: "0 12px 24px #10172c99" }} />)}</div>
</AbsoluteFill>;

export const ProfessionsThumbnailClockmaker: React.FC = () => <AbsoluteFill style={thumbBase}>
  <Host image="purrrfolio-anchor-mechanics.png" />
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#1b2942bb,#1b2942df)" }} />
  <Img src={staticFile("cards/clockmaker.png")} style={{ position: "absolute", left: 70, top: 55, width: 395, height: 592, objectFit: "cover", borderRadius: 20, border: "8px solid #ea9a9b", boxShadow: "0 20px 40px #10172ccc" }} />
  <div style={{ position: "absolute", right: 45, top: 165, width: 710, textAlign: "right", color: cream, fontSize: 74, lineHeight: .95, fontWeight: 950 }}>MEET THE<br/>CLOCKMAKER</div>
  <div style={{ position: "absolute", right: 48, bottom: 154, color: gold, fontSize: 30, fontWeight: 900 }}>MYTHIC · PROFESSIONS</div>
</AbsoluteFill>;
