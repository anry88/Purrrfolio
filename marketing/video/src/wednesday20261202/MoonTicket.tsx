import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./captions/en.json";
import {
  fps,
  liner,
  narrationLeadFrames,
  runId,
  sceneFrames,
  train,
} from "./timeline";

type Card = typeof train;
const cream = "#fff0c7";
const gold = "#eec583";
const lavender = "#e2d2fe";
const ink = "#171727";
const serif = "Georgia, serif";
const sans = "Arial, sans-serif";
const frameClamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const image = (card: Card) => staticFile(`cards/${card.image}`);

const NightBackdrop: React.FC<{ card?: Card }> = ({ card = train }) => (
  <AbsoluteFill style={{ backgroundColor: ink, overflow: "hidden" }}>
    <Img
      src={image(card)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: "scale(1.13)",
        filter: "blur(39px) saturate(0.8)",
        opacity: 0.68,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(150deg, #12152ff5, #1b193569 50%, #111024ec 82%)",
      }}
    />
  </AbsoluteFill>
);

const FullCard: React.FC<{ card: Card; width: number }> = ({ card, width }) => (
  <Img
    src={image(card)}
    alt={card.name}
    style={{
      display: "block",
      width,
      height: width * 1.5,
      borderRadius: 24,
      objectFit: "contain",
      boxShadow: "0 19px 48px #070617be",
    }}
  />
);

const Ticket: React.FC<{ hook: string }> = ({ hook }) => (
  <div
    style={{
      width: "100%",
      padding: "42px 0 50px",
      borderRadius: 26,
      color: ink,
      background: "linear-gradient(105deg, #fff0ca, #f5d289)",
      textAlign: "center",
      boxShadow: "0 21px 45px #090618b0",
    }}
  >
    <div
      style={{
        margin: "0 35px 25px",
        borderBottom: "3px dashed #84643d",
        paddingBottom: 23,
        font: `bold 27px/1 ${sans}`,
        letterSpacing: 6,
      }}
    >
      MOONLIGHT TICKET
    </div>
    <div style={{ font: `bold 75px/1.04 ${serif}`, letterSpacing: -2 }}>
      {hook}
    </div>
  </div>
);

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, 16, 95], [25, 0, -12], frameClamp);
  return (
    <AbsoluteFill>
      <NightBackdrop />
      <div
        style={{
          position: "absolute",
          top: 397,
          left: 116,
          transform: "rotate(-11deg)",
        }}
      >
        <FullCard card={train} width={438} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 445,
          right: 134,
          transform: "rotate(11deg)",
        }}
      >
        <FullCard card={liner} width={432} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 945,
          left: 150,
          width: 725,
          transform: `translateY(${rise}px) rotate(-3deg)`,
        }}
      >
        <Ticket hook="One ticket. Two rides." />
      </div>
    </AbsoluteFill>
  );
};

const Hero: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  const offset = interpolate(frame, [0, 12, 164], [57, 0, -17], frameClamp);
  const isTrain = card === train;
  return (
    <AbsoluteFill>
      <NightBackdrop card={card} />
      <div
        style={{
          position: "absolute",
          top: 183,
          left: 106,
          width: 800,
          color: cream,
          textAlign: "center",
          transform: `translateY(${offset}px)`,
        }}
      >
        <div style={{ font: `bold 67px/1.05 ${serif}` }}>{card.name}</div>
        <div
          style={{
            margin: "16px 0 30px",
            color: lavender,
            font: `bold 24px/1 ${sans}`,
            letterSpacing: 7,
          }}
        >
          EPIC
        </div>
        <div style={{ display: "grid", placeItems: "center" }}>
          <FullCard card={card} width={610} />
        </div>
        <div
          style={{
            color: gold,
            marginTop: 31,
            font: `bold 29px/1.2 ${sans}`,
            letterSpacing: 3,
          }}
        >
          {isTrain ? "WINDOW SEAT" : "MOONLIT DECK"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Choice: React.FC = () => {
  const frame = useCurrentFrame();
  const showHandle = frame >= sceneFrames.cta - sceneFrames.choice;
  return (
    <AbsoluteFill>
      <NightBackdrop card={liner} />
      <div
        style={{
          position: "absolute",
          inset: "218px 140px auto 94px",
          textAlign: "center",
          color: cream,
        }}
      >
        <div style={{ font: `bold 82px/0.98 ${serif}`, letterSpacing: -3 }}>
          Same moon.
          <br />
          Your choice.
        </div>
        <div style={{ display: "flex", gap: 31, marginTop: 62 }}>
          {[train, liner].map((card) => (
            <div key={card.name} style={{ flex: 1 }}>
              <FullCard card={card} width={400} />
              <div
                style={{
                  whiteSpace: "nowrap",
                  marginTop: 22,
                  font: `bold 42px/1.12 ${serif}`,
                }}
              >
                {card.name}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            margin: "38px auto 0",
            width: "96%",
            padding: "23px 0",
            borderRadius: 17,
            background: showHandle ? cream : "#241f37",
            color: showHandle ? ink : lavender,
            font: `bold 36px/1.15 ${sans}`,
            boxShadow: "0 10px 31px #0906187f",
          }}
        >
          {showHandle ? "Find @PurrrfolioBot in Telegram" : "Two Epic Transport cats"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const musicGain = (frame: number) => {
  const ms = (frame * 1000) / fps;
  const duck = Math.max(
    ...captions.map(({ startMs, endMs }) =>
      Math.min(
        interpolate(ms, [startMs - 140, startMs - 60], [0, 3], frameClamp),
        interpolate(ms, [endMs + 100, endMs + 260], [3, 0], frameClamp),
      ),
    ),
  );
  return 10 ** (-duck / 20);
};

export const MoonTicketShort: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame * 1000) / fps;
  const cue = captions.find((caption) => ms >= caption.startMs && ms < caption.endMs);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={sceneFrames.train}>
        <Opening />
      </Sequence>
      <Sequence from={sceneFrames.train} durationInFrames={sceneFrames.liner - sceneFrames.train}>
        <Hero card={train} />
      </Sequence>
      <Sequence from={sceneFrames.liner} durationInFrames={sceneFrames.choice - sceneFrames.liner}>
        <Hero card={liner} />
      </Sequence>
      <Sequence from={sceneFrames.choice}>
        <Choice />
      </Sequence>
      {cue && frame < sceneFrames.cta && (
        <div
          style={{
            position: "absolute",
            top: 1504,
            left: 118,
            width: 782,
            boxSizing: "border-box",
            padding: "22px 25px",
            borderRadius: 19,
            color: "#fff9eb",
            background: "#10101de8",
            textAlign: "center",
            font: `bold 45px/1.13 ${sans}`,
            textWrap: "balance",
          }}
        >
          {cue.text}
        </div>
      )}
      <Audio src={staticFile(`audio/generated/${runId}-music.wav`)} volume={musicGain} />
      <Sequence from={narrationLeadFrames}>
        <Audio src={staticFile(`audio/generated/${runId}-voice.wav`)} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MoonTicketThumbnail: React.FC = () => (
  <AbsoluteFill>
    <NightBackdrop card={liner} />
    {[train, liner].map((card, index) => (
      <div
        key={card.name}
        style={{
          position: "absolute",
          top: 445 + 53 * index,
          left: 97 + 433 * index,
          transform: `rotate(${index === 0 ? -9 : 9}deg)`,
        }}
      >
        <FullCard card={card} width={443} />
      </div>
    ))}
    <div style={{ position: "absolute", top: 1200, left: 138, width: 804 }}>
      <Ticket hook="Same moon?" />
    </div>
  </AbsoluteFill>
);

export const TrainPortraitThumbnail: React.FC = () => (
  <AbsoluteFill>
    <NightBackdrop />
    <Img
      src={image(train)}
      alt={train.name}
      style={{
        position: "absolute",
        inset: "333px 0 auto",
        width: 1080,
        height: 1120,
        objectFit: "cover",
        objectPosition: "center 32%",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 1190,
        left: 110,
        width: 860,
        textAlign: "center",
        padding: "22px 0 32px",
        borderRadius: 24,
        background: ink,
        color: cream,
        font: `bold 89px/0.97 ${serif}`,
      }}
    >
      Save me a seat
    </div>
  </AbsoluteFill>
);
