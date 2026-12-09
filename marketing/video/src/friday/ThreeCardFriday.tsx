import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261002-friday-01/captions/en.json";

const navy = "#24344a";
const cream = "#fff8e8";
const cards = [
  {id: "blanket-burrito", name: "Blanket Burrito", rarity: "COMMON", color: "#91a9a1"},
  {id: "yarn-keeper", name: "Yarn Keeper", rarity: "UNCOMMON", color: "#ac9bbd"},
  {id: "fireplace-friend", name: "Fireplace Friend", rarity: "RARE", color: "#dc8b59"},
] as const;

const Stage: React.FC<{children: React.ReactNode; eyebrow: string; title: string}> = ({children, eyebrow, title}) => <AbsoluteFill style={{background: "radial-gradient(circle at 65% 17%, #fff8dc, #eccfaf 53%, #9d857a)", color: navy, fontFamily: '"Avenir Next", Arial, sans-serif'}}>
  <div style={{position: "absolute", inset: "62px 54px 156px", borderRadius: 38, background: cream, boxShadow: "0 25px 70px #27364a35", border: "3px solid #ffffffb3"}} />
  <div style={{position: "absolute", left: 100, top: 105, fontSize: 27, fontWeight: 900, letterSpacing: 4}}>PURRRFOLIO · PAWCAST CUT</div>
  <div style={{position: "absolute", left: 100, top: 163, right: 100, color: "#ab6b4b", fontSize: 28, fontWeight: 900, letterSpacing: 4}}>{eyebrow}</div>
  <div style={{position: "absolute", left: 100, top: 208, right: 100, fontSize: 69, lineHeight: 1.05, fontWeight: 950}}>{title}</div>
  {children}
</AbsoluteFill>;

const CardImage: React.FC<{id: string; left: number; top: number; width: number; rotation?: number}> = ({id, left, top, width, rotation = 0}) => <Img src={staticFile(`cards/${id}.png`)} style={{position: "absolute", left, top, width, height: width * 1.5, borderRadius: 22, rotate: `${rotation}deg`, boxShadow: "0 24px 40px #26334958"}} />;

const Host: React.FC = () => <Img src={staticFile("host/purrrfolio-anchor-pack.png")} style={{position: "absolute", left: 90, top: 395, width: 900, height: 507, objectFit: "cover", borderRadius: 26, boxShadow: "0 20px 42px #26334955"}} />;

const Hook: React.FC = () => <Stage eyebrow="ONE FLUFFY PACK" title="Three surprises inside">
  <Host />
  <div style={{position: "absolute", top: 1000, left: 110, right: 110, padding: "30px 38px", borderRadius: 24, background: navy, color: cream, fontSize: 43, fontWeight: 900, textAlign: "center"}}>What did Purrcy find?</div>
</Stage>;

const Fan: React.FC = () => <Stage eyebrow="AN EDITORIAL EXAMPLE" title="One pack, three cats">
  <CardImage id="blanket-burrito" left={98} top={490} width={360} rotation={-9} />
  <CardImage id="fireplace-friend" left={625} top={490} width={360} rotation={9} />
  <CardImage id="yarn-keeper" left={360} top={440} width={360} />
  <div style={{position: "absolute", top: 1120, left: 115, right: 115, fontSize: 37, fontWeight: 850, textAlign: "center"}}>A sample roll from Cozy Home</div>
</Stage>;

const Tableau: React.FC = () => <Stage eyebrow="COZY HOME COLLECTION" title="Meet the trio">
  {cards.map((card, index) => <div key={card.id} style={{position: "absolute", left: 108 + index * 293, top: 480, width: 270}}>
    <Img src={staticFile(`cards/${card.id}.png`)} style={{width: 270, height: 405, borderRadius: 20, boxShadow: "0 19px 34px #26334955"}} />
    <div style={{marginTop: 20, minHeight: 72, fontSize: 27, lineHeight: 1.15, fontWeight: 900, textAlign: "center"}}>{card.name}</div>
    <div style={{padding: "12px 6px", borderRadius: 12, background: card.color, textAlign: "center", fontSize: 24, fontWeight: 950, letterSpacing: 1}}>{card.rarity}</div>
  </div>)}
  <div style={{position: "absolute", top: 1150, left: 130, right: 130, fontSize: 34, fontWeight: 800, textAlign: "center"}}>Common · Uncommon · Rare</div>
</Stage>;

const Random: React.FC = () => <Stage eyebrow="THE REAL DROP RULE" title="Your pack will vary">
  <div style={{position: "absolute", top: 475, left: 145, right: 145, padding: "54px 50px", borderRadius: 35, background: "#e7dbca", border: "3px dashed #b88c65", textAlign: "center"}}>
    <div style={{fontSize: 138}}>?</div>
    <div style={{fontSize: 50, lineHeight: 1.16, fontWeight: 950}}>Cards roll at random</div>
    <div style={{marginTop: 26, fontSize: 35, lineHeight: 1.25, fontWeight: 750}}>This trio is one possible example, never a guaranteed pull.</div>
  </div>
</Stage>;

const Choice: React.FC = () => <Stage eyebrow="YOUR PICK" title="Which would you keep?">
  {cards.map((card, index) => <CardImage key={card.id} id={card.id} left={110 + index * 293} top={545} width={270} />)}
  <div style={{position: "absolute", top: 1050, left: 130, right: 130, fontSize: 35, fontWeight: 850, textAlign: "center"}}>Blanket · Yarn · Fireplace</div>
</Stage>;

const Cta: React.FC = () => <Stage eyebrow="KEEP COLLECTING" title="Find your next cat">
  <Img src={staticFile("host/purrrfolio-anchor-outro.png")} style={{position: "absolute", left: 90, top: 395, width: 900, height: 507, objectFit: "cover", borderRadius: 26, boxShadow: "0 20px 42px #26334955"}} />
  <div style={{position: "absolute", top: 985, left: 116, right: 116, padding: "30px", borderRadius: 24, background: navy, color: cream, fontSize: 49, fontWeight: 950, textAlign: "center"}}>Find @PurrrfolioBot in Telegram</div>
</Stage>;

const BurnedCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = captions.find(({startMs, endMs}) => frame * 1000 / 30 >= startMs && frame * 1000 / 30 < endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 177, left: 78, right: 78, padding: "17px 27px", borderRadius: 21, background: "#172843ed", color: cream, fontFamily: '"Avenir Next", Arial, sans-serif', fontSize: 39, fontWeight: 850, lineHeight: 1.13, textAlign: "center", boxShadow: "0 12px 28px #17284366"}}>{cue.text}</div>;
};

export const ThreeCardFridayVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scenes = [
    {start: 0, end: 150, view: <Hook />},
    {start: 150, end: 330, view: <Fan />},
    {start: 330, end: 555, view: <Tableau />},
    {start: 555, end: 675, view: <Random />},
    {start: 675, end: 765, view: <Choice />},
    {start: 765, end: 900, view: <Cta />},
  ];
  return <AbsoluteFill>
    <Audio src={staticFile("audio/generated/youtube-short-20261002-friday-01-music.wav")} volume={(f) => f >= 60 && f <= 827 ? 0.708 : 1} />
    <Sequence from={60}><Audio src={staticFile("audio/generated/youtube-short-20261002-friday-01-voice.wav")} /></Sequence>
    {scenes.map(({start, end, view}, index) => <AbsoluteFill key={index} style={{opacity: interpolate(frame, [start - 10, start, end - 10, end], [index === 0 ? 1 : 0, 1, 1, index === scenes.length - 1 ? 1 : 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>{view}</AbsoluteFill>)}
    <BurnedCaptions />
  </AbsoluteFill>;
};

export const FridayThumbnailTrio: React.FC = () => <Stage eyebrow="PURRRFOLIO PACK" title="">
  <div style={{position: "absolute", top: 365, left: 100, right: 100, fontSize: 76, lineHeight: 1.05, fontWeight: 950, textAlign: "center"}}>THREE SURPRISES</div>
  <CardImage id="blanket-burrito" left={95} top={650} width={360} rotation={-8} />
  <CardImage id="fireplace-friend" left={625} top={650} width={360} rotation={8} />
  <CardImage id="yarn-keeper" left={360} top={600} width={360} />
</Stage>;

export const FridayThumbnailChoice: React.FC = () => <Stage eyebrow="PURRRFOLIO PACK" title="">
  <div style={{position: "absolute", top: 365, left: 100, right: 100, fontSize: 82, lineHeight: 1.05, fontWeight: 950, textAlign: "center"}}>WHICH ONE?</div>
  {cards.map((card, index) => <CardImage key={card.id} id={card.id} left={110 + index * 293} top={635} width={270} />)}
  <div style={{position: "absolute", top: 1125, left: 130, right: 130, fontSize: 43, fontWeight: 950, textAlign: "center"}}>YOUR COZY PICK</div>
</Stage>;
