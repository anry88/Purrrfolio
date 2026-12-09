import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261001-calendar-rollover-01/captions/en.json";

const ink = "#25334a";
const paper = "#fff8e9";
const art = {
  september: staticFile("cards/september.png"),
  october: staticFile("cards/october.png"),
  autumn: staticFile("cards/season-autumn.png"),
};

const Page: React.FC<{children: React.ReactNode; month?: "September" | "October"}> = ({children, month = "October"}) => (
  <AbsoluteFill style={{background: month === "October" ? "radial-gradient(circle at 70% 25%, #ffdfab, #ecc89b 44%, #a45d4d)" : "radial-gradient(circle at 28% 18%, #fff5de, #d8d9cf 48%, #7892a0)", color: ink, fontFamily: '"Avenir Next", Arial, sans-serif'}}>
    <div style={{position: "absolute", top: 72, left: 72, fontSize: 30, fontWeight: 900, letterSpacing: 4}}>PURRRFOLIO</div>
    <div style={{position: "absolute", top: 120, left: 72, fontSize: 24, fontWeight: 850, letterSpacing: 4}}>CALENDAR CATS</div>
    <div style={{position: "absolute", left: 58, right: 58, top: 190, bottom: 150, background: paper, borderRadius: 36, boxShadow: "0 25px 65px #352a3447", border: "3px solid #ffffffa3"}} />
    {children}
  </AbsoluteFill>
);

const Heading: React.FC<{eyebrow: string; title: string; subtitle?: string}> = ({eyebrow, title, subtitle}) => <div style={{position: "absolute", top: 258, left: 108, right: 108, textAlign: "center"}}>
  <div style={{fontSize: 28, fontWeight: 850, color: "#9c694e", letterSpacing: 4}}>{eyebrow}</div>
  <div style={{fontSize: 75, lineHeight: 1.04, fontWeight: 950, marginTop: 10}}>{title}</div>
  {subtitle && <div style={{fontSize: 31, fontWeight: 700, marginTop: 12}}>{subtitle}</div>}
</div>;

const Card: React.FC<{id: keyof typeof art; width?: number; left?: number; top?: number; rotate?: number}> = ({id, width = 485, left = 298, top = 525, rotate = 0}) => <Img src={art[id]} style={{position: "absolute", width, height: width * 1.5, left, top, borderRadius: 25, transform: `rotate(${rotate}deg)`, boxShadow: "0 24px 55px #1d293d50"}} />;

const Label: React.FC<{text: string; top?: number; dark?: boolean}> = ({text, top = 1320, dark = false}) => <div style={{position: "absolute", top, left: 118, right: 118, padding: "18px 28px", borderRadius: 18, fontSize: 32, lineHeight: 1.2, fontWeight: 850, textAlign: "center", color: dark ? paper : ink, background: dark ? ink : "#edd9b8"}}>{text}</div>;

const Intro: React.FC = () => <Page month="September">
  <Heading eyebrow="THE PAGE TURNS" title="October arrives" subtitle="September → October" />
  <Card id="september" width={455} left={312} top={535} />
  <Label text="A new month, one new Calendar Cat" />
</Page>;

const Before: React.FC = () => <Page month="September">
  <Heading eyebrow="BEFORE · SEPTEMBER" title="September" subtitle="The previous monthly card" />
  <Card id="september" />
  <Label text="RARE  ·  Available in September" />
</Page>;

const After: React.FC = () => <Page>
  <Heading eyebrow="AFTER · OCTOBER" title="October" subtitle="The new monthly card" />
  <Card id="october" />
  <Label text="COMMON  ·  Available in October" />
</Page>;

const Season: React.FC = () => <Page>
  <Heading eyebrow="THE SEASON STAYS" title="Autumn" subtitle="A Mythic season card" />
  <Card id="autumn" />
  <Label text="MYTHIC  ·  Available Sep–Nov" />
</Page>;

const Chance: React.FC = () => <Page>
  <Heading eyebrow="THE DROP RULE" title="Eligible, never guaranteed" subtitle="Pack and free card rolls are random" />
  <Card id="october" width={380} left={137} top={650} rotate={-6} />
  <Card id="autumn" width={380} left={568} top={650} rotate={6} />
  <Label text="October + Autumn are eligible now" top={1300} />
</Page>;

const End: React.FC = () => <Page>
  <Heading eyebrow="YOUR OCTOBER PICK" title="Which would you find?" />
  <Card id="october" width={400} left={120} top={575} rotate={-5} />
  <Card id="autumn" width={400} left={558} top={575} rotate={5} />
  <Label text="Find @PurrrfolioBot in Telegram" top={1285} dark />
</Page>;

const BurnedCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = captions.find(({startMs, endMs}) => frame * 1000 / 30 >= startMs && frame * 1000 / 30 < endMs);
  if (!cue) return null;
  return <div style={{position: "absolute", bottom: 178, left: 76, right: 76, padding: "18px 28px", borderRadius: 22, background: "#172843ed", color: "#fff8e9", fontFamily: '"Avenir Next", Arial, sans-serif', fontSize: 40, fontWeight: 850, lineHeight: 1.16, textAlign: "center", boxShadow: "0 12px 28px #17284366"}}>{cue.text}</div>;
};

export const OctoberRolloverVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scenes = [
    {start: 0, end: 150, view: <Intro />},
    {start: 150, end: 270, view: <Before />},
    {start: 270, end: 470, view: <After />},
    {start: 470, end: 650, view: <Season />},
    {start: 650, end: 790, view: <Chance />},
    {start: 790, end: 1020, view: <End />},
  ];
  return <AbsoluteFill>
    <Audio src={staticFile("audio/generated/youtube-short-20261001-calendar-rollover-01-music.wav")} volume={(f) => f >= 60 && f <= 875 ? 0.708 : 1} />
    <Sequence from={60}><Audio src={staticFile("audio/generated/youtube-short-20261001-calendar-rollover-01-voice.wav")} /></Sequence>
    {scenes.map(({start, end, view}, index) => <AbsoluteFill key={index} style={{opacity: interpolate(frame, [start - 10, start, end - 10, end], [index === 0 ? 1 : 0, 1, 1, index === scenes.length - 1 ? 1 : 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>{view}</AbsoluteFill>)}
    <BurnedCaptions />
  </AbsoluteFill>;
};

export const ThumbnailCalendarTurn: React.FC = () => <Page>
  <Heading eyebrow="CALENDAR CATS" title="OCTOBER TAKES OVER" />
  <Card id="september" width={350} left={105} top={705} rotate={-8} />
  <Card id="october" width={480} left={480} top={605} rotate={6} />
  <Label text="SEPTEMBER → OCTOBER" top={1390} dark />
</Page>;

export const ThumbnailOctoberAutumn: React.FC = () => <Page>
  <Heading eyebrow="CALENDAR CATS" title="TWO ELIGIBLE NOW" />
  <Card id="october" width={415} left={115} top={650} rotate={-5} />
  <Card id="autumn" width={415} left={550} top={650} rotate={5} />
  <Label text="OCTOBER + AUTUMN" top={1400} dark />
</Page>;
