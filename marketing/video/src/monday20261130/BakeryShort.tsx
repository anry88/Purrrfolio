import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "../../../runs/youtube-short-20261130-monday-01/captions/en.json";
import {
  bike,
  bikeStartFrame,
  fps,
  galleryStartFrame,
  run,
  starship,
  voiceStartFrame,
} from "./route";

type CardData = typeof starship;

const paper = "#ffebc8";
const ink = "#221c26";
const serif = "Georgia, serif";
const mono = "Menlo, monospace";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const art = (card: CardData) => staticFile(`cards/${card.file}`);

const Background: React.FC<{ card: CardData }> = ({ card }) => (
  <AbsoluteFill style={{ backgroundColor: "#242031", color: paper }}>
    <Img
      src={art(card)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        filter: "blur(40px)",
        opacity: 0.42,
        transform: "scale(1.13)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(165deg, #232031eb 3%, #2214263d 49%, #1d1724f5 95%)",
      }}
    />
  </AbsoluteFill>
);

const RouteSlip: React.FC<{ distance: string; detail: string }> = ({
  distance,
  detail,
}) => (
  <div
    style={{
      position: "absolute",
      display: "grid",
      gridTemplateColumns: "1fr 112px",
      left: 96,
      top: 144,
      width: 824,
      boxSizing: "border-box",
      color: ink,
      padding: "29px 35px 34px",
      gap: 18,
      background: paper,
      borderRadius: 18,
      boxShadow: "0 14px 32px #120c1e85",
    }}
  >
    <div>
      <div style={{ font: `bold 23px/1.2 ${mono}`, letterSpacing: 4 }}>
        DESTINATION / BAKERY
      </div>
      <div style={{ font: `bold 69px/1.15 ${serif}`, letterSpacing: -3 }}>
        {distance}
      </div>
    </div>
    <div
      style={{
        gridColumn: "2",
        gridRow: "1 / 3",
        alignSelf: "center",
        width: 88,
        height: 88,
        padding: 8,
        border: "2px dashed #85644f",
        borderRadius: "50%",
        color: "#85644f",
        display: "grid",
        placeItems: "center",
        font: `42px/1 ${serif}`,
      }}
    >
      ↗
    </div>
    <div
      style={{
        borderTop: "2px dashed #b89d85",
        paddingTop: 17,
        font: `bold 24px/1.2 ${mono}`,
        letterSpacing: 1,
      }}
    >
      {detail}
    </div>
  </div>
);

const CardImage: React.FC<{ card: CardData; width: number }> = ({
  card,
  width,
}) => (
  <Img
    src={art(card)}
    alt={card.name}
    style={{
      display: "block",
      width,
      borderRadius: width > 400 ? 26 : 18,
      boxShadow: "0 24px 58px #0e0919b5",
    }}
  />
);

const CardName: React.FC<{ card: CardData }> = ({ card }) => (
  <div style={{ marginTop: 21, textAlign: "center" }}>
    <div style={{ font: `bold 44px/1.1 ${serif}`, color: paper }}>
      {card.name}
    </div>
    <div
      style={{
        color: card.color,
        font: `bold 21px/1.2 ${mono}`,
        letterSpacing: 3,
        marginTop: 8,
        textTransform: "uppercase",
      }}
    >
      {card.rarity}
    </div>
  </div>
);

const RouteScene: React.FC<{ card: CardData }> = ({ card }) => {
  const frame = useCurrentFrame();
  const isStarship = card === starship;
  const detail = isStarship
    ? frame >= 118
      ? "PILOT ASKS: WHICH PLANET?"
      : "REQUEST / A QUICK RIDE"
    : frame >= 155
      ? "1 FOR ME  +  1 FOR THE DRIVER"
      : "PICKUP / TWO CROISSANTS";
  const drift = interpolate(frame, [0, 340], [0, -16], clamp);
  const entry = isStarship ? 0 : interpolate(frame, [0, 13], [25, 0], clamp);

  return (
    <AbsoluteFill>
      <Background card={card} />
      <RouteSlip
        distance={isStarship ? "Two blocks away" : "Courier confirmed"}
        detail={detail}
      />
      <div
        style={{
          position: "absolute",
          left: 202,
          width: 600,
          top: 436,
          transform: `translateY(${entry + drift}px)`,
        }}
      >
        <CardImage card={card} width={600} />
        <CardName card={card} />
      </div>
    </AbsoluteFill>
  );
};

const Gallery: React.FC = () => (
  <AbsoluteFill>
    <Background card={bike} />
    <div
      style={{
        position: "absolute",
        left: 82,
        width: 840,
        top: 160,
        color: paper,
        textAlign: "center",
      }}
    >
      <div style={{ font: `bold 25px/1.2 ${mono}`, letterSpacing: 5 }}>
        TRANSPORT COLLECTION
      </div>
      <div
        style={{
          marginTop: 24,
          font: `bold 79px/1.02 ${serif}`,
          letterSpacing: -3,
        }}
      >
        Which ride would
        <br />
        you collect first?
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 105,
        width: 803,
        top: 476,
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      {[starship, bike].map((card) => (
        <div key={card.file}>
          <CardImage card={card} width={380} />
          <CardName card={card} />
        </div>
      ))}
    </div>
    <div
      style={{
        position: "absolute",
        left: 120,
        width: 770,
        top: 1230,
        padding: "25px 16px 31px",
        boxSizing: "border-box",
        textAlign: "center",
        color: ink,
        backgroundColor: paper,
        borderRadius: 17,
      }}
    >
      <div style={{ font: `bold 23px/1.2 ${mono}`, letterSpacing: 3 }}>
        FIND IN TELEGRAM
      </div>
      <div style={{ font: `bold 62px/1.2 ${serif}`, letterSpacing: -3 }}>
        @PurrrfolioBot
      </div>
    </div>
  </AbsoluteFill>
);

const burnIn = [
  "I asked for a ride to the bakery.",
  "It’s two blocks away.",
  "Starship Ark asks which planet.",
  "Room for two croissants.",
  "One for me, and one for the driver.",
  "Which Transport cat would you collect first?",
  "Find @PurrrfolioBot in Telegram.",
];

const Caption: React.FC = () => {
  const ms = (useCurrentFrame() / fps) * 1000;
  const index = captions.findIndex(
    ({ startMs, endMs }) => startMs <= ms && ms < endMs,
  );
  const text = burnIn[index];
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 100,
        width: 804,
        top: 1487,
        padding: "19px 26px 20px",
        boxSizing: "border-box",
        textAlign: "center",
        color: "#fff8e8",
        backgroundColor: "#1c1622eb",
        borderRadius: 20,
        font: "bold 47px/1.14 Arial, sans-serif",
      }}
    >
      {text}
    </div>
  );
};

const musicGain = (frame: number) => {
  const ms = (frame / fps) * 1000;
  // Keep the gain steady between words, with a brief ramp on either edge of speech.
  const speechDistance = Math.min(
    ...captions.map(({ startMs, endMs }) =>
      Math.max(startMs - ms, ms - endMs, 0),
    ),
  );
  return interpolate(speechDistance, [75, 240], [10 ** (-3 / 20), 1], clamp);
};

export const BakeryShort: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#221c26" }}>
    <Sequence durationInFrames={bikeStartFrame}>
      <RouteScene card={starship} />
    </Sequence>
    <Sequence
      from={bikeStartFrame}
      durationInFrames={galleryStartFrame - bikeStartFrame}
    >
      <RouteScene card={bike} />
    </Sequence>
    <Sequence from={galleryStartFrame}>
      <Gallery />
    </Sequence>
    <Caption />
    <Audio
      src={staticFile(`audio/generated/${run}-music.wav`)}
      volume={musicGain}
    />
    <Sequence from={voiceStartFrame}>
      <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
    </Sequence>
  </AbsoluteFill>
);

export const StarshipThumb: React.FC = () => (
  <AbsoluteFill>
    <Background card={starship} />
    <div
      style={{
        position: "absolute",
        left: 116,
        right: 116,
        top: 399,
        textAlign: "center",
        color: paper,
        font: `bold 116px/0.95 ${serif}`,
        letterSpacing: -6,
        textShadow: "0 8px 25px #1a1026",
      }}
    >
      Wrong planet?
    </div>
    <div
      style={{
        position: "absolute",
        top: 596,
        left: 169,
        width: 742,
        height: 860,
        overflow: "hidden",
        border: "7px solid #f3a69c",
        borderRadius: 36,
        boxShadow: "0 24px 70px #160c21c0",
      }}
    >
      <Img
        src={art(starship)}
        style={{ position: "absolute", width: 1050, top: -186, left: -155 }}
      />
    </div>
  </AbsoluteFill>
);

export const BikeThumb: React.FC = () => (
  <AbsoluteFill>
    <Background card={bike} />
    <div
      style={{
        position: "absolute",
        top: 410,
        left: 111,
        width: 858,
        padding: "23px 30px 32px",
        boxSizing: "border-box",
        color: ink,
        background: paper,
        borderRadius: 18,
        textAlign: "center",
        font: `bold 94px/0.96 ${serif}`,
        letterSpacing: -4,
        boxShadow: "0 14px 37px #160c2185",
      }}
    >
      Just two blocks
    </div>
    <div
      style={{
        position: "absolute",
        top: 639,
        left: 120,
        transform: "rotate(-8deg)",
      }}
    >
      <CardImage card={starship} width={450} />
    </div>
    <div
      style={{
        position: "absolute",
        top: 724,
        left: 484,
        transform: "rotate(7deg)",
      }}
    >
      <CardImage card={bike} width={470} />
    </div>
  </AbsoluteFill>
);
