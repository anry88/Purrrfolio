import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "../../../runs/youtube-short-20261123-monday-01/captions/en.json";

const run = "youtube-short-20261123-monday-01";
const cards = {
  ramen: {
    id: "midnight-ramen",
    name: "Midnight Ramen",
    rarity: "Epic",
    accent: "#ead8ff",
  },
  honey: {
    id: "golden-honey",
    name: "Golden Honey",
    rarity: "Legendary",
    accent: "#ffe3aa",
  },
};
type Card = (typeof cards)[keyof typeof cards];

const serif = 'Georgia, "Times New Roman", serif';
const sans = '"Avenir Next", "Trebuchet MS", sans-serif';
const cream = "#fff0d4";
const ink = "#241629";

const art = (card: Card) => staticFile(`cards/${card.id}.png`);

const Cover: React.FC<{ color: string }> = ({ color }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 45% 46%, ${color} 0%, #271b35 54%, #130f20 91%)`,
      color: cream,
      fontFamily: sans,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 45,
        border: "1px solid #f4dab64d",
        borderRadius: 96,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 63,
        border: "1px solid #f4dab627",
        borderRadius: 80,
      }}
    />
  </AbsoluteFill>
);

const Headline: React.FC<{
  children: React.ReactNode;
  top?: number;
  size?: number;
}> = ({ children, top = 246, size = 94 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 110,
      right: 148,
      textAlign: "center",
      font: `bold ${size}px/1.01 ${serif}`,
      letterSpacing: -3,
      textShadow: "0 4px 18px #12091b",
    }}
  >
    {children}
  </div>
);

const CardImage: React.FC<{
  card: Card;
  width: number;
  style?: React.CSSProperties;
}> = ({ card, width, style }) => (
  <Img
    src={art(card)}
    style={{
      display: "block",
      width,
      height: width * 1.5,
      borderRadius: width * 0.046,
      boxShadow: "0 24px 54px #140c1eb5",
      ...style,
    }}
  />
);

const CardLabel: React.FC<{ card: Card; compact?: boolean }> = ({
  card,
  compact = false,
}) => (
  <div
    style={{
      textAlign: "center",
      paddingTop: compact ? 15 : 21,
      fontFamily: sans,
    }}
  >
    <div
      style={{ fontWeight: 760, fontSize: compact ? 35 : 50, lineHeight: 1.09 }}
    >
      {card.name}
    </div>
    <div
      style={{
        color: card.accent,
        fontSize: compact ? 23 : 29,
        fontWeight: 760,
        letterSpacing: 2.5,
        textTransform: "uppercase",
        marginTop: 6,
      }}
    >
      {card.rarity}
    </div>
  </div>
);

const Hero: React.FC<{ card: Card; honey?: boolean }> = ({
  card,
  honey = false,
}) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 185], [15, -7], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ color: cream }}>
      <Cover color={honey ? "#77502f" : "#584677"} />
      <Headline>
        {honey ? (
          <>
            Dessert has a<br />
            dress code.
          </>
        ) : (
          <>
            Just a<br />
            midnight snack.
          </>
        )}
      </Headline>
      <div
        style={{
          position: "absolute",
          left: 206,
          top: 482,
          transform: `translateY(${drift}px)`,
        }}
      >
        <CardImage card={card} width={610} />
      </div>
      <div style={{ position: "absolute", left: 108, right: 166, top: 1405 }}>
        <CardLabel card={card} />
      </div>
    </AbsoluteFill>
  );
};

const Pair: React.FC<{ thumbnail?: boolean }> = ({ thumbnail = false }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ color: cream }}>
      <Cover color="#684866" />
      <Headline top={thumbnail ? 380 : 265} size={thumbnail ? 100 : 88}>
        {thumbnail ? (
          <>Just a snack?</>
        ) : (
          <>
            Who gets
            <br />a seat?
          </>
        )}
      </Headline>
      <div
        style={{
          position: "absolute",
          left: 111,
          right: 162,
          top: thumbnail ? 640 : 575,
          display: "flex",
          gap: 32,
          justifyContent: "center",
        }}
      >
        {[cards.ramen, cards.honey].map((card, i) => (
          <div
            key={card.id}
            style={{
              transform: thumbnail
                ? `rotate(${i === 0 ? -5 : 5}deg)`
                : undefined,
              marginTop: i * 65,
            }}
          >
            <CardImage card={card} width={377} />
            {!thumbnail && <CardLabel card={card} compact />}
          </div>
        ))}
      </div>
      {!thumbnail && frame >= 135 && (
        <div
          style={{
            position: "absolute",
            top: 1370,
            left: 108,
            right: 166,
            padding: "22px 20px",
            borderRadius: 28,
            background: cream,
            color: ink,
            textAlign: "center",
            font: `760 36px/1.1 ${sans}`,
          }}
        >
          Find @PurrrfolioBot in Telegram
        </div>
      )}
    </AbsoluteFill>
  );
};

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(frame, [0, 10], [0, 1], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const BurnedCaption: React.FC = () => {
  const ms = (useCurrentFrame() * 1000) / 30;
  const cue = captions.find(
    ({ startMs, endMs }) => ms >= startMs && ms < endMs,
  );
  return cue ? (
    <div
      style={{
        position: "absolute",
        left: 117,
        right: 170,
        top: 1575,
        textAlign: "center",
        padding: "16px 23px",
        borderRadius: 26,
        background: "#170f24ef",
        boxShadow: "0 7px 30px #130f2088",
        color: "#fff9ef",
        font: `720 42px/1.2 ${sans}`,
        textWrap: "balance",
      }}
    >
      {cue.text}
    </div>
  ) : null;
};

const musicVolume = (frame: number) => {
  const quiet = 10 ** (-3 / 20);
  return interpolate(frame, [3, 11, 552, 565], [1, quiet, quiet, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

export const MidnightSnack: React.FC = () => (
  <AbsoluteFill>
    <Audio
      src={staticFile(`audio/generated/${run}-music.wav`)}
      volume={musicVolume}
    />
    <Sequence from={11}>
      <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
    </Sequence>
    <Sequence durationInFrames={232}>
      <Hero card={cards.ramen} />
    </Sequence>
    <Sequence from={222} durationInFrames={214}>
      <FadeIn>
        <Hero card={cards.honey} honey />
      </FadeIn>
    </Sequence>
    <Sequence from={426}>
      <FadeIn>
        <Pair />
      </FadeIn>
    </Sequence>
    <BurnedCaption />
  </AbsoluteFill>
);

export const MidnightThumbnailPair: React.FC = () => <Pair thumbnail />;

export const MidnightThumbnailPortrait: React.FC = () => (
  <AbsoluteFill style={{ color: cream }}>
    <Cover color="#77502f" />
    <Headline top={351} size={100}>
      Royal dessert?
    </Headline>
    <div
      style={{
        position: "absolute",
        top: 583,
        left: 125,
        width: 790,
        height: 850,
        overflow: "hidden",
        borderRadius: "48% 48% 8% 8%",
        border: "8px solid #f8d99c",
        boxShadow: "0 25px 70px #160c18bf",
      }}
    >
      <Img
        src={art(cards.honey)}
        style={{ position: "absolute", width: 1120, left: -180, top: -272 }}
      />
    </div>
  </AbsoluteFill>
);
