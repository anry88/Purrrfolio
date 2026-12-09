import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "../../../runs/youtube-short-20261127-friday-01/captions/en.json";

const run = "youtube-short-20261127-friday-01";
const snowy = {
  id: "snowy",
  name: "Snowy",
  rarity: "Common",
  tint: "#fbe0b6",
  x: "53%",
  y: "52%",
};
const skater = {
  id: "ice-skater",
  name: "Ice Skater",
  rarity: "Rare",
  tint: "#b9e8ff",
  x: "51%",
  y: "43%",
};
type Card = typeof snowy;
const serif = 'Georgia, "Times New Roman", serif';
const sans = '"Avenir Next", "Trebuchet MS", sans-serif';
const art = (card: Card) => staticFile(`cards/${card.id}.png`);

const CardImage: React.FC<{ card: Card; width: number }> = ({
  card,
  width,
}) => (
  <Img
    src={art(card)}
    style={{
      display: "block",
      width,
      height: width * 1.5,
      borderRadius: 28,
      boxShadow: "0 22px 64px #020c20c9",
    }}
  />
);

const WinterBackdrop: React.FC<{ card?: Card }> = ({ card }) => (
  <AbsoluteFill style={{ background: "#111f35", overflow: "hidden" }}>
    {card && (
      <Img
        src={art(card)}
        style={{
          position: "absolute",
          inset: -50,
          width: 1180,
          height: 2020,
          objectFit: "cover",
          filter: "blur(43px)",
          opacity: 0.65,
        }}
      />
    )}
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(165deg,#09172bf0 5%,#203a5780 50%,#0b182dfc 100%)",
      }}
    />
  </AbsoluteFill>
);

const EditorialTitle: React.FC<{
  children: React.ReactNode;
  top: number;
  size: number;
}> = ({ children, top, size }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 76,
      right: 105,
      textAlign: "center",
      color: "#fff4e1",
      font: `bold ${size}px/.98 ${serif}`,
      letterSpacing: -3,
      textShadow: "0 5px 35px #09172b",
    }}
  >
    {children}
  </div>
);

const Portrait: React.FC<{ card: Card; flip?: boolean }> = ({
  card,
  flip = false,
}) => (
  <AbsoluteFill
    style={{
      clipPath: flip
        ? "polygon(100% 0,100% 100%,27% 100%,70% 0)"
        : "polygon(0 0,70% 0,27% 100%,0 100%)",
      overflow: "hidden",
    }}
  >
    <Img
      src={art(card)}
      style={{
        position: "absolute",
        width: 710,
        height: 1240,
        objectFit: "cover",
        objectPosition: `${card.x} ${card.y}`,
        top: -130,
        left: flip ? 353 : -119,
        transform: "scale(1.14)",
      }}
    />
  </AbsoluteFill>
);

const DuelPortraits: React.FC<{ top: number; height: number }> = ({
  top,
  height,
}) => (
  <AbsoluteFill
    style={{
      top,
      height,
      overflow: "hidden",
      borderBlock: "5px solid #adcbe1",
    }}
  >
    <Portrait card={snowy} />
    <Portrait card={skater} flip />
    <AbsoluteFill
      style={{
        clipPath: "polygon(69.65% 0,70.25% 0,27.35% 100%,26.75% 100%)",
        background: "#e0f3ff",
      }}
    />
    <AbsoluteFill
      style={{ background: "linear-gradient(transparent 56%,#0a193866)" }}
    />
  </AbsoluteFill>
);

const Intro: React.FC = () => (
  <AbsoluteFill>
    <WinterBackdrop />
    <DuelPortraits top={510} height={845} />
    <EditorialTitle top={267} size={118}>
      Pick your
      <br />
      snow-day cat
    </EditorialTitle>
  </AbsoluteFill>
);

const Hero: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, 14], [48, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <WinterBackdrop card={card} />
      <EditorialTitle top={226} size={108}>
        {card.name}
      </EditorialTitle>
      <div
        style={{
          position: "absolute",
          top: 352,
          left: 75,
          right: 105,
          textAlign: "center",
          font: `800 31px/1 ${sans}`,
          color: card.tint,
          letterSpacing: 8,
        }}
      >
        {card.rarity.toUpperCase()}
      </div>
      <div
        style={{
          position: "absolute",
          top: 444 + rise,
          left: 199,
          transform: `rotate(${card.id === "snowy" ? -3 : 3}deg)`,
        }}
      >
        <CardImage card={card} width={640} />
      </div>
    </AbsoluteFill>
  );
};

const Choice: React.FC = () => (
  <AbsoluteFill>
    <WinterBackdrop />
    <EditorialTitle top={285} size={104}>
      Who’s coming
      <br />
      with you?
    </EditorialTitle>
    <div
      style={{
        position: "absolute",
        top: 620,
        left: 99,
        transform: "rotate(-6deg)",
      }}
    >
      <CardImage card={snowy} width={413} />
    </div>
    <div
      style={{
        position: "absolute",
        top: 662,
        left: 517,
        transform: "rotate(6deg)",
      }}
    >
      <CardImage card={skater} width={413} />
    </div>
  </AbsoluteFill>
);

const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const active = captions.find(
    (caption) =>
      (frame * 1000) / 30 >= caption.startMs &&
      (frame * 1000) / 30 < caption.endMs,
  );
  const text = frame >= 628 ? "Find @PurrrfolioBot in Telegram" : active?.text;
  if (!text) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 98,
        right: 127,
        top: 1450,
        background: "#07182def",
        border: "2px solid #7dabc58c",
        padding: "22px 25px",
        borderRadius: 23,
        textAlign: "center",
        color: "#ffffff",
        font: `700 48px/1.16 ${sans}`,
      }}
    >
      {text}
    </div>
  );
};

export const SnowDay: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={94}>
      <Intro />
    </Sequence>
    <Sequence from={94} durationInFrames={174}>
      <Hero card={snowy} />
    </Sequence>
    <Sequence from={268} durationInFrames={226}>
      <Hero card={skater} />
    </Sequence>
    <Sequence from={494}>
      <Choice />
    </Sequence>
    <Subtitle />
    <Audio
      src={staticFile(`audio/generated/${run}-music.wav`)}
      volume={(frame) =>
        interpolate(frame, [5, 12, 632, 650], [1, 0.708, 0.708, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
    <Sequence from={9}>
      <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
    </Sequence>
  </AbsoluteFill>
);

export const SnowDayThumb: React.FC = () => (
  <AbsoluteFill>
    <WinterBackdrop />
    <DuelPortraits top={650} height={833} />
    <EditorialTitle top={384} size={115}>
      Pick Your
      <br />
      Partner
    </EditorialTitle>
  </AbsoluteFill>
);

export const SkaterThumb: React.FC = () => (
  <AbsoluteFill>
    <WinterBackdrop card={skater} />
    <EditorialTitle top={359} size={113}>
      Winter Has
      <br />a Dress Code
    </EditorialTitle>
    <div
      style={{
        position: "absolute",
        top: 640,
        left: 262,
        transform: "rotate(6deg)",
      }}
    >
      <CardImage card={skater} width={556} />
    </div>
  </AbsoluteFill>
);
