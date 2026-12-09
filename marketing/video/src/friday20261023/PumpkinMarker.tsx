import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import captions from "../../../runs/youtube-short-20261023-friday-01/captions/en.json";

const cards = [
  {src: staticFile("cards/halloween-candy-sorter.png"), name: "Candy Sorter", rarity: "COMMON"},
  {src: staticFile("cards/halloween-dragon-costume.png"), name: "Dragon Costume", rarity: "EPIC"},
  {src: staticFile("cards/halloween-midnight-parade.png"), name: "Midnight Parade", rarity: "MYTHIC"},
];
const cream = "#fff0d9";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';

const Backdrop: React.FC = () => <AbsoluteFill style={{background: "radial-gradient(circle at 50% 34%, #9d633f 0%, #4b3143 46%, #232237 100%)"}}>
  <div style={{position: "absolute", inset: 28, border: "3px solid #ffd79a69", borderRadius: 44}} />
  <div style={{position: "absolute", left: 130, top: 330, width: 820, height: 1100, background: "#ffb35a24", borderRadius: 90, filter: "blur(85px)"}} />
</AbsoluteFill>;
const Header: React.FC<{eyebrow: string; title: string}> = ({eyebrow, title}) => <div style={{position: "absolute", top: 185, left: 76, right: 76, fontFamily: font, textAlign: "center", color: cream}}>
  <div style={{fontSize: 31, letterSpacing: 3, color: "#ffcc87", fontWeight: 900}}>{eyebrow}</div>
  <div style={{fontSize: 68, fontWeight: 950, lineHeight: 1.05, marginTop: 18}}>{title}</div>
</div>;

const Gallery: React.FC<{title: string; question?: boolean}> = ({title, question = false}) => <AbsoluteFill><Backdrop /><Header eyebrow="HALLOWEEN COLLECTION" title={title} />
  <div style={{position: "absolute", top: 575, left: 54, right: 54, display: "flex", gap: 16, alignItems: "center"}}>
    {cards.map((card) => <div key={card.name} style={{width: 312, textAlign: "center", color: cream, fontFamily: font}}>
      <Img src={card.src} style={{width: 312, height: 468, borderRadius: 19, boxShadow: "0 25px 40px #171225ae"}} />
      <div style={{fontSize: 29, fontWeight: 950, marginTop: 20, minHeight: 72}}>{card.name}</div>
      <div style={{fontSize: 27, color: "#ffd28e", letterSpacing: 2, fontWeight: 900}}>{card.rarity}</div>
    </div>)}
  </div>
  <div style={{position: "absolute", top: 1260, left: 95, right: 95, textAlign: "center", color: cream, fontFamily: font, fontSize: 39, fontWeight: 850}}>{question ? "Which card would you choose?" : "Look at the upper-right corner ↗"}</div>
  {question && <div style={{position: "absolute", top: 1390, left: 90, right: 90, background: "#fff0d9", color: "#40253b", borderRadius: 24, padding: "18px 15px", textAlign: "center", fontFamily: font, fontWeight: 950, fontSize: 39}}>Find @PurrrfolioBot in Telegram</div>}
</AbsoluteFill>;

const Markers: React.FC = () => <AbsoluteFill><Backdrop /><Header eyebrow="SPOT THE MATCH" title="One little pumpkin" />
  <div style={{position: "absolute", top: 550, left: 95, right: 95, display: "flex", gap: 20}}>
    {cards.map((card) => <div key={card.name} style={{width: 280, color: cream, textAlign: "center", fontFamily: font}}>
      <div style={{width: 280, height: 280, overflow: "hidden", borderRadius: "50%", border: "7px solid #ffc87e", boxShadow: "0 24px 50px #1d172eaa"}}>
        <Img src={card.src} style={{width: 1120, height: 1680, maxWidth: "none", transform: "translate(-820px, -20px)"}} />
      </div>
      <div style={{fontSize: 32, fontWeight: 950, marginTop: 30}}>{card.rarity}</div>
    </div>)}
  </div>
  <div style={{position: "absolute", top: 1040, left: 100, right: 100, textAlign: "center", color: cream, fontFamily: font, fontSize: 45, fontWeight: 900}}>Same collection marker.</div>
  <div style={{position: "absolute", top: 1130, left: 140, right: 140, textAlign: "center", color: "#ffcd8c", fontFamily: font, fontSize: 37, fontWeight: 750}}>Different cards. Different rarity frames.</div>
</AbsoluteFill>;

const RarityWall: React.FC = () => <AbsoluteFill><Backdrop /><Header eyebrow="THREE REAL CARDS" title="Common · Epic · Mythic" />
  <div style={{position: "absolute", top: 510, left: 62, right: 62, display: "flex", gap: 19}}>
    {cards.map((card) => <div key={card.name} style={{width: 306, textAlign: "center", color: cream, fontFamily: font}}>
      <div style={{fontSize: 30, color: "#ffce8c", fontWeight: 950, marginBottom: 22}}>{card.rarity}</div>
      <Img src={card.src} style={{width: 306, height: 459, borderRadius: 18, boxShadow: "0 25px 50px #171225bb"}} />
      <div style={{fontSize: 27, fontWeight: 850, marginTop: 22}}>{card.name}</div>
    </div>)}
  </div>
  <div style={{position: "absolute", top: 1250, left: 100, right: 100, color: cream, fontFamily: font, textAlign: "center", fontSize: 37, fontWeight: 800}}>The pumpkin stays in the upper right.</div>
</AbsoluteFill>;

const BurnedCaption: React.FC = () => {
  const {fps} = useVideoConfig();
  const ms = useCurrentFrame() * 1000 / fps;
  const cue = captions.find((item) => ms >= item.startMs && ms < item.endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 175, left: 64, right: 64, borderRadius: 22, background: "#151626ed", color: "white", padding: "15px 21px", textAlign: "center", fontFamily: font, fontSize: 35, lineHeight: 1.18, fontWeight: 850}}>{cue.text}</div>;
};

export const PumpkinMarkerFriday: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = frame < 8 * fps ? <Gallery title="What links these cards?" /> : frame < 16 * fps ? <Markers /> : frame < 23 * fps ? <RarityWall /> : <Gallery title="Which one is yours?" question />;
  const opacity = interpolate(frame, [0, 18, 32 * fps - 21, 32 * fps - 1], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return <AbsoluteFill style={{opacity}}>
    <Audio src={staticFile("audio/generated/youtube-short-20261023-friday-01-music.wav")} volume={f => f >= 45 && f <= 840 ? 0.708 : 1} />
    <Sequence from={45}><Audio src={staticFile("audio/generated/youtube-short-20261023-friday-01-voice.wav")} /></Sequence>
    {scene}<BurnedCaption />
  </AbsoluteFill>;
};

export const PumpkinThumbnailGallery: React.FC = () => <AbsoluteFill><Backdrop /><Header eyebrow="HALLOWEEN COLLECTION" title="ONE PUMPKIN" /><div style={{position: "absolute", top: 555, left: 70, right: 70, display: "flex", gap: 20}}>{cards.map((card) => <Img key={card.name} src={card.src} style={{width: 300, height: 450, borderRadius: 18}} />)}</div><div style={{position: "absolute", top: 1100, left: 100, right: 100, color: cream, fontFamily: font, fontSize: 52, textAlign: "center", fontWeight: 950}}>THREE RARITIES</div></AbsoluteFill>;
export const PumpkinThumbnailMarkers: React.FC = () => <AbsoluteFill><Markers /><div style={{position: "absolute", top: 1380, left: 110, right: 110, background: cream, borderRadius: 24, padding: 20, textAlign: "center", fontFamily: font, color: "#40253b", fontWeight: 950, fontSize: 53}}>SAME LITTLE PUMPKIN</div></AbsoluteFill>;
