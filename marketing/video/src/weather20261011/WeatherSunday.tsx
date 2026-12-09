import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captions from "../../../runs/youtube-full-20261011-sunday-01/captions/en.json";

const cream = "#fff3df";
const ink = "#26354b";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const cardGroups = [
  [
    { id: "sunny", name: "Sunny", rarity: "COMMON" },
    { id: "windy", name: "Windy", rarity: "COMMON" },
    { id: "snowy", name: "Snowy", rarity: "COMMON" },
  ],
  [
    { id: "blossom", name: "Blossom", rarity: "UNCOMMON" },
    { id: "cloudy", name: "Cloudy", rarity: "UNCOMMON" },
    { id: "rainy", name: "Rainy", rarity: "RARE" },
  ],
  [
    { id: "first-snow", name: "First Snow", rarity: "RARE" },
    { id: "thunder", name: "Thunder", rarity: "EPIC" },
    { id: "rainbow-chaser", name: "Rainbow Chaser", rarity: "EPIC" },
  ],
  [
    { id: "storm-keeper", name: "Storm Keeper", rarity: "LEGENDARY" },
    { id: "aurora", name: "Aurora", rarity: "MYTHIC" },
  ],
];
type Card = (typeof cardGroups)[number][number];
const groupPalette = [
  ["#f9d89a", "#e1edf3"],
  ["#edc8b8", "#c7e5ed"],
  ["#bdd5e4", "#e3c5e9"],
  ["#dfbe92", "#a5bde7"],
];

const Panel = ({ children }: { children: React.ReactNode }) => (
  <div style={{ background: "#fff7e9e8", border: "4px solid #d8b98b", borderRadius: 28, boxShadow: "0 20px 45px #17233a35", color: ink }}>{children}</div>
);

const Header = ({ page }: { page: string }) => (
  <div style={{ position: "absolute", top: 34, left: 72, right: 72, display: "flex", justifyContent: "space-between", color: ink, fontWeight: 900, letterSpacing: 2.5, fontSize: 26 }}>
    <span>🐾 SUNDAY PAWCAST</span><span>WEATHER &amp; SEASONS · COLLECTION GALLERY</span><span>{page}</span>
  </div>
);

const CardPortrait = ({ card, width, offset = 0 }: { card: Card; width: number; offset?: number }) => {
  const frame = useCurrentFrame();
  const y = Math.sin((frame + offset) / 72) * 5;
  return <div style={{ width, textAlign: "center", transform: `translateY(${y}px)` }}>
    <Img src={staticFile(`cards/${card.id}.png`)} style={{ width, height: width * 1.5, objectFit: "cover", borderRadius: 17, boxShadow: "0 18px 32px #26354b55" }} />
    <div style={{ color: ink, fontSize: 34, fontWeight: 900, marginTop: 12 }}>{card.name}</div>
    <div style={{ color: "#8a5d37", fontSize: 23, fontWeight: 850, letterSpacing: 2 }}>{card.rarity}</div>
  </div>;
};

const Gallery = ({ index }: { index: number }) => {
  const group = cardGroups[index];
  const [left, right] = groupPalette[index];
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 18% 15%, ${left}, ${right} 58%, #e5dac9)`, fontFamily: font }}>
    <Header page={`${index + 1} / 4`} />
    <div style={{ position: "absolute", left: 80, top: 120, color: ink, fontSize: 48, fontWeight: 950 }}>{["Bright beginnings", "Clouds and showers", "Changing skies", "The far horizon"][index]}</div>
    <div style={{ position: "absolute", top: 210, left: group.length === 2 ? 185 : 90, display: "flex", gap: group.length === 2 ? 95 : 38 }}>
      {group.map((card, i) => <CardPortrait key={card.id} card={card} width={group.length === 2 ? 385 : 350} offset={i * 15} />)}
    </div>
    <div style={{ position: "absolute", left: 1360, top: 215, width: 440, height: 490, overflow: "hidden", borderRadius: 30, border: "5px solid #d8b98b", boxShadow: "0 16px 36px #26354b45" }}>
      <Img src={staticFile("host/purrrfolio-anchor.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
    <div style={{ position: "absolute", left: 1378, top: 729, width: 420, color: ink, fontSize: 27, fontWeight: 850, textAlign: "center" }}>11 real cards · one collection</div>
  </AbsoluteFill>;
};

const Opening = () => <AbsoluteFill style={{ background: "linear-gradient(115deg,#e5d7bf,#f7e6c7,#dae7e8)", fontFamily: font }}>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{ position: "absolute", right: 80, top: 78, width: 870, height: 870, objectFit: "contain" }} />
  <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 1110, background: "linear-gradient(90deg,#26354bf4,#26354bd8,#26354b00)" }} />
  <div style={{ position: "absolute", left: 85, top: 80, color: "#e5b46e", fontSize: 30, fontWeight: 900, letterSpacing: 4 }}>SUNDAY PAWCAST · COLLECTION GALLERY</div>
  <div style={{ position: "absolute", left: 85, top: 290, color: cream, fontSize: 100, fontWeight: 950, lineHeight: .96 }}>A LITTLE<br/>WEATHER DIARY</div>
  <div style={{ position: "absolute", left: 90, top: 610, color: "#f3ce91", fontSize: 39, fontWeight: 850 }}>Weather &amp; Seasons · 11 cards</div>
</AbsoluteFill>;

const Reward = () => <AbsoluteFill style={{ background: "linear-gradient(125deg,#e9c694,#d2e0d3 53%,#a7c2d2)", fontFamily: font }}>
  <Header page="THE COLLECTION" />
  <div style={{ position: "absolute", left: 95, top: 185, width: 900 }}>
    <div style={{ color: ink, fontSize: 79, fontWeight: 950, lineHeight: 1 }}>ELEVEN CARDS<br/>TO COLLECT</div>
    <div style={{ marginTop: 47, color: ink, fontSize: 38, fontWeight: 750, lineHeight: 1.2 }}>Available all year · private and group chats</div>
    <div style={{ marginTop: 36, color: ink, fontSize: 35, fontWeight: 750 }}>The gallery tracks your missing cards.</div>
    <div style={{ marginTop: 45, padding: "24px 34px", width: 725 }}><Panel><div style={{ padding: "20px 30px", fontSize: 35, fontWeight: 900 }}>Complete all 11 → 1 free pack</div></Panel></div>
  </div>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{ position: "absolute", right: 85, top: 155, width: 700, height: 700, objectFit: "contain" }} />
</AbsoluteFill>;

const Closing = () => <AbsoluteFill style={{ background: ink, fontFamily: font }}>
  <Img src={staticFile("host/purrrfolio-anchor-outro.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#26354bf7,#26354bd8 40%,transparent 75%)" }} />
  <div style={{ position: "absolute", left: 90, top: 200, color: cream, width: 820, fontSize: 74, fontWeight: 950, lineHeight: 1.04 }}>WHICH WEATHER<br/>CARD IS YOUR<br/>FAVORITE?</div>
  <div style={{ position: "absolute", left: 95, top: 620, color: "#f3ce91", fontSize: 38, fontWeight: 850 }}>Find @PurrrfolioBot in Telegram</div>
</AbsoluteFill>;

const Captions = () => {
  const frame = useCurrentFrame();
  const cue = captions.find((caption) => frame >= Math.floor(caption.startMs * 30 / 1000) && frame < Math.ceil(caption.endMs * 30 / 1000));
  return cue ? <div style={{ position: "absolute", bottom: 31, left: 180, right: 180, textAlign: "center", fontFamily: font }}>
    <span style={{ display: "inline-block", maxWidth: 1430, background: "#142033ed", borderRadius: 18, padding: "12px 24px", color: "white", fontSize: 35, lineHeight: 1.22, fontWeight: 750, boxShadow: "0 8px 20px #14203377" }}>{cue.text}</span>
  </div> : null;
};

export const WeatherSunday: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / 30;
  const fade = interpolate(frame, [0, 18, 3132, 3150], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: ink, opacity: fade }}>
    <Audio src={staticFile("audio/generated/youtube-full-20261011-sunday-01-music.wav")} volume={(f) => f < 120 || f > 3030 ? 1 : 0.708} />
    <Sequence from={120}><Audio src={staticFile("audio/generated/youtube-full-20261011-sunday-01-narration.wav")} /></Sequence>
    {sec < 17.2 ? <Opening /> : sec < 30.6 ? <Gallery index={0} /> : sec < 43.4 ? <Gallery index={1} /> : sec < 57.4 ? <Gallery index={2} /> : sec < 72.2 ? <Gallery index={3} /> : sec < 91.5 ? <Reward /> : <Closing />}
    <Captions />
  </AbsoluteFill>;
};

const thumbnailBase: React.CSSProperties = { fontFamily: font, color: cream, background: ink };
export const WeatherThumbnailGallery: React.FC = () => <AbsoluteFill style={thumbnailBase}>
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg,#384c65,#b2946d,#a9c3cc)" }} />
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{ position: "absolute", right: -25, top: 90, width: 480, height: 570, objectFit: "contain" }} />
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#26354bec,#26354baa 60%,transparent)" }} />
  <div style={{ position: "absolute", top: 35, left: 50, fontSize: 23, color: "#f3ce91", fontWeight: 900, letterSpacing: 3 }}>SUNDAY PAWCAST</div>
  <div style={{ position: "absolute", left: 55, top: 143, fontSize: 80, lineHeight: .94, fontWeight: 950 }}>ELEVEN<br/>WEATHER CATS</div>
  <div style={{ position: "absolute", left: 53, top: 415, display: "flex", gap: 14 }}>{["sunny","rainy","aurora"].map((id) => <Img key={id} src={staticFile(`cards/${id}.png`)} style={{ width: 145, height: 218, borderRadius: 10, boxShadow: "0 10px 24px #142033aa" }} />)}</div>
</AbsoluteFill>;

export const WeatherThumbnailAurora: React.FC = () => <AbsoluteFill style={thumbnailBase}>
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg,#9db8d6,#584779,#26354b)" }} />
  <Img src={staticFile("cards/aurora.png")} style={{ position: "absolute", left: 55, top: 38, width: 405, height: 608, borderRadius: 18, boxShadow: "0 22px 42px #142033aa" }} />
  <div style={{ position: "absolute", right: 53, top: 147, width: 690, textAlign: "right", fontSize: 85, lineHeight: .94, fontWeight: 950 }}>MEET<br/>AURORA</div>
  <div style={{ position: "absolute", right: 57, top: 405, color: "#f3ce91", fontSize: 32, fontWeight: 900 }}>MYTHIC · WEATHER &amp; SEASONS</div>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{ position: "absolute", right: 45, bottom: 12, width: 240, height: 240, objectFit: "cover", borderRadius: 120, border: "5px solid #f3ce91" }} />
</AbsoluteFill>;
