import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";

const colors = {ink: "#1f273a", cream: "#fff8eb", dusk: "#294064", honey: "#f6c982", leaf: "#b6673a"};
const cards = {
  august: staticFile("cards/august.png"),
  september: staticFile("cards/september.png"),
  summer: staticFile("cards/season-summer.png"),
  autumn: staticFile("cards/season-autumn.png"),
};
const captionLines = [
  {start: 82, end: 198, text: "Calendar Cats changed with September."},
  {start: 198, end: 374, text: "August: Uncommon · Summer: Legendary"},
  {start: 391, end: 552, text: "September: Rare · Autumn: Mythic"},
  {start: 552, end: 647, text: "Each card has its own available months."},
  {start: 663, end: 809, text: "Eligible cards still roll at random."},
  {start: 809, end: 887, text: "Which September card would you find?"},
  {start: 887, end: 981, text: "Find @PurrrfolioBot in Telegram."},
];

const Card: React.FC<{id: keyof typeof cards; width: number; x: number; y: number; rotation?: number}> = ({id, width, x, y, rotation = 0}) => <Img src={cards[id]} style={{position: "absolute", width, height: width * 1.5, left: x, top: y, borderRadius: 28, transform: `rotate(${rotation}deg)`, boxShadow: "0 26px 65px #151e354a"}} />;

const Base: React.FC<{children: React.ReactNode; warm?: boolean}> = ({children, warm = false}) => <AbsoluteFill style={{background: warm ? "radial-gradient(circle at 70% 24%, #ffe4b9, #f7c78b 38%, #ac664d 100%)" : "radial-gradient(circle at 25% 20%, #fff6df, #d7e3e1 44%, #91a7bd 100%)", color: colors.ink, fontFamily: '"Avenir Next", Arial, sans-serif', overflow: "hidden"}}>
  <div style={{position: "absolute", top: 90, left: 78, fontSize: 31, fontWeight: 900, letterSpacing: 5}}>PURRRFOLIO</div>
  <div style={{position: "absolute", top: 136, left: 78, fontSize: 27, fontWeight: 800, letterSpacing: 4, color: warm ? "#86462e" : "#456484"}}>CALENDAR CATS</div>
  {children}
</AbsoluteFill>;

const Chip: React.FC<{left: number; top: number; width: number; text: string; dark?: boolean}> = ({left, top, width, text, dark = false}) => <div style={{position: "absolute", left, top, width, background: dark ? colors.dusk : colors.cream, color: dark ? colors.cream : colors.ink, padding: "17px 16px", borderRadius: 21, fontSize: 30, lineHeight: 1.12, fontWeight: 850, textAlign: "center", whiteSpace: "pre-line", boxShadow: "0 10px 28px #1b203030"}}>{text.split(String.fromCharCode(92) + "n").join(String.fromCharCode(10))}</div>;

const Header: React.FC<{kicker: string; title: string; subtitle?: string; size?: number}> = ({kicker, title, subtitle, size = 83}) => <div style={{position: "absolute", left: 78, right: 78, top: 225}}>
  <div style={{fontSize: 30, fontWeight: 900, letterSpacing: 4, color: colors.leaf}}>{kicker}</div>
  <div style={{fontSize: size, fontWeight: 950, lineHeight: 1.0, marginTop: 12}}>{title}</div>
  {subtitle && <div style={{fontSize: 32, fontWeight: 700, marginTop: 20}}>{subtitle}</div>}
</div>;

const Hook: React.FC = () => <Base>
  <Header kicker="THE MONTH CHANGED" title="New calendar cats" subtitle="August → September" />
  <Card id="august" width={420} x={92} y={685} rotation={-8} />
  <Card id="september" width={472} x={505} y={654} rotation={7} />
  <Chip left={152} top={1450} width={775} text="Two cards leave. Two cards arrive." dark />
</Base>;

const Before: React.FC = () => <Base>
  <Header kicker="PREVIOUS MONTH" title="August + Summer" />
  <Card id="august" width={448} x={75} y={603} rotation={-4} />
  <Card id="summer" width={448} x={557} y={603} rotation={4} />
  <Chip left={72} top={1312} width={454} text="August · Uncommon\nAvailable: August" />
  <Chip left={554} top={1312} width={454} text="Summer · Legendary\nAvailable: Jun–Aug" />
</Base>;

const After: React.FC = () => <Base warm>
  <Header kicker="CURRENT MONTH" title="September + Autumn" size={68} />
  <Card id="september" width={448} x={75} y={603} rotation={-4} />
  <Card id="autumn" width={448} x={557} y={603} rotation={4} />
  <Chip left={72} top={1312} width={454} text="September · Rare\nAvailable: September" />
  <Chip left={554} top={1312} width={454} text="Autumn · Mythic\nAvailable: Sep–Nov" />
</Base>;

const Eligibility: React.FC = () => <Base warm>
  <Header kicker="HOW IT WORKS" title="Eligible ≠ guaranteed" subtitle="A pack or free card still rolls at random." />
  <Card id="september" width={485} x={296} y={630} />
  <Chip left={126} top={1420} width={828} text="September and Autumn are available now" dark />
</Base>;

const End: React.FC = () => <Base warm>
  <Header kicker="YOUR SEPTEMBER PICK" title="Which would you find?" />
  <Card id="september" width={405} x={130} y={638} rotation={-5} />
  <Card id="autumn" width={405} x={545} y={638} rotation={5} />
  <Chip left={90} top={1370} width={900} text="Find @PurrrfolioBot in Telegram" dark />
</Base>;

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const active = captionLines.find((caption) => frame >= caption.start && frame < caption.end);
  if (!active) return null;
  return <div style={{position: "absolute", left: 88, right: 88, bottom: 185, background: "#16233fe8", color: "#fff8eb", padding: "19px 24px", borderRadius: 23, fontFamily: '"Avenir Next", Arial, sans-serif', fontSize: 41, lineHeight: 1.14, fontWeight: 850, textAlign: "center", boxShadow: "0 12px 30px #16233f55"}}>{active.text}</div>;
};

export const SeptemberRolloverVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scenes = [
    {start: 0, end: 198, view: <Hook />},
    {start: 198, end: 390, view: <Before />},
    {start: 390, end: 663, view: <After />},
    {start: 663, end: 810, view: <Eligibility />},
    {start: 810, end: 1140, view: <End />},
  ];
  return <AbsoluteFill>
    <Audio src={staticFile("audio/generated/youtube-short-20260930-wednesday-rollover-01-music.wav")} volume={(f) => f >= 75 && f <= 985 ? 0.708 : 1} />
    <Sequence from={75}><Audio src={staticFile("audio/generated/youtube-short-20260930-wednesday-rollover-01-voice.wav")} /></Sequence>
    {scenes.map(({start, end, view}, index) => <AbsoluteFill key={index} style={{opacity: interpolate(frame, [start - 12, start, end - 12, end], [index === 0 ? 1 : 0, 1, 1, index === scenes.length - 1 ? 1 : 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>{view}</AbsoluteFill>)}
    <Captions />
  </AbsoluteFill>;
};

export const ThumbnailBeforeAfter: React.FC = () => <Base warm>
  <div style={{position: "absolute", top: 315, left: 90, right: 90, fontSize: 106, lineHeight: 0.98, fontWeight: 950, textAlign: "center"}}>SEPTEMBER<br/>IS HERE</div>
  <Card id="august" width={390} x={103} y={725} rotation={-7} />
  <Card id="september" width={492} x={483} y={685} rotation={6} />
  <Chip left={176} top={1460} width={728} text="CALENDAR CATS" dark />
</Base>;

export const ThumbnailSeasonPair: React.FC = () => <Base warm>
  <div style={{position: "absolute", top: 315, left: 90, right: 90, fontSize: 101, lineHeight: 0.98, fontWeight: 950, textAlign: "center"}}>NEW SEASON<br/>NEW CARDS</div>
  <Card id="september" width={455} x={110} y={700} rotation={-5} />
  <Card id="autumn" width={455} x={515} y={700} rotation={5} />
  <Chip left={176} top={1450} width={728} text="RARE + MYTHIC" dark />
</Base>;
