import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "../../../runs/youtube-short-20261125-wednesday-01/captions/en.json";

const run = "youtube-short-20261125-wednesday-01";
const cards = {
  pie: { id: "apple-pie", name: "Apple Pie", rarity: "Uncommon" },
  donut: { id: "donut", name: "Donut", rarity: "Common" },
};
type Card = (typeof cards)[keyof typeof cards];

const serif = 'Georgia, "Times New Roman", serif';
const sans = '"Trebuchet MS", Arial, sans-serif';
const ink = "#432119";
const berry = "#72293c";
const cream = "#fff3df";
const art = (card: Card) => staticFile(`cards/${card.id}.png`);

const Tablecloth: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#7d283d",
      backgroundImage:
        "repeating-linear-gradient(90deg, #38152d22 0 34px, transparent 34px 68px), repeating-linear-gradient(0deg, #38152d25 0 34px, transparent 34px 68px)",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: "195px 117px 203px 80px",
        borderRadius: "47% 47% 28px 28px / 9% 9% 28px 28px",
        border: "3px solid #eab68a",
        background: "radial-gradient(ellipse at 45% 30%, #fff6e2, #f2d1a2)",
        boxShadow: "0 22px 55px #37152980, inset 0 0 0 13px #f5dbb3",
      }}
    />
  </AbsoluteFill>
);

const Heading: React.FC<{
  children: React.ReactNode;
  top: number;
  size?: number;
}> = ({ children, top, size = 92 }) => (
  <div
    style={{
      position: "absolute",
      left: 127,
      right: 165,
      top,
      font: `bold ${size}px/1.03 ${serif}`,
      letterSpacing: -2,
      textAlign: "center",
      color: ink,
    }}
  >
    {children}
  </div>
);

const CardImage: React.FC<{ card: Card; width: number }> = ({
  card,
  width,
}) => (
  <Img
    src={art(card)}
    style={{
      width,
      height: width * 1.5,
      display: "block",
      borderRadius: 20,
      boxShadow: "0 15px 30px #4f201f64",
    }}
  />
);

const PlaceCard: React.FC<{ label: string; detail?: string; top: number }> = ({
  label,
  detail,
  top,
}) => (
  <div
    style={{
      position: "absolute",
      left: 205,
      width: 633,
      top,
      color: cream,
      background: berry,
      border: "2px solid #a95355",
      borderRadius: 20,
      padding: "17px 15px 19px",
      textAlign: "center",
      font: `bold 52px/1 ${serif}`,
      boxShadow: "0 7px 0 #512637",
    }}
  >
    {label}
    {detail && (
      <div style={{ font: `bold 25px/1.2 ${sans}`, marginTop: 7 }}>
        {detail}
      </div>
    )}
  </div>
);

const Opening: React.FC = () => (
  <AbsoluteFill>
    <Heading top={350} size={112}>
      One chair left.
    </Heading>
    <div
      style={{
        position: "absolute",
        width: 550,
        height: 550,
        left: 246,
        top: 628,
        borderRadius: "50%",
        background: "#fff9ed",
        boxShadow:
          "0 17px 32px #5d362942, inset 0 0 0 10px #fffdf5, inset 0 0 0 15px #bd7657",
        display: "grid",
        placeItems: "center",
      }}
    >
      <div
        style={{
          width: 380,
          height: 380,
          borderRadius: "50%",
          background: "#f9e9cf",
          border: "3px solid #d69e70",
        }}
      />
    </div>
  </AbsoluteFill>
);

const Arrival: React.FC<{ card: Card; costume?: boolean }> = ({
  card,
  costume,
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 32, 80], [1.56, 1.38, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <Heading top={318} size={78}>
        {costume ? "Dressed for dessert" : "A pie to share"}
      </Heading>
      <div
        style={{
          position: "absolute",
          left: 241,
          top: 457,
          width: 560,
          height: 840,
          overflow: "hidden",
          borderRadius: 20,
        }}
      >
        <div
          style={{
            transform: `scale(${costume ? zoom : 1})`,
            transformOrigin: "50% 45%",
          }}
        >
          <CardImage card={card} width={560} />
        </div>
      </div>
      <PlaceCard label={card.name} detail={card.rarity} top={1322} />
    </AbsoluteFill>
  );
};

const Spread: React.FC<{ thumbnail?: boolean }> = ({ thumbnail }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Heading top={thumbnail ? 351 : 304} size={thumbnail ? 106 : 81}>
        {thumbnail ? "Who gets the chair?" : "Room for both"}
      </Heading>
      <div
        style={{
          position: "absolute",
          left: 124,
          right: 162,
          top: thumbnail ? 660 : 557,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: 40,
          color: ink,
          textAlign: "center",
        }}
      >
        {[cards.donut, cards.pie].map((card, index) => (
          <div
            key={card.id}
            style={{
              marginTop: index * 96,
              transform: thumbnail
                ? `rotate(${index === 0 ? -6 : 7}deg)`
                : undefined,
            }}
          >
            {!thumbnail && (
              <div style={{ font: `bold 27px/1.2 ${sans}`, marginBottom: 16 }}>
                {index === 0 ? "GETS THE CHAIR" : "PIE FOR THE TABLE"}
              </div>
            )}
            <CardImage card={card} width={355} />
            {!thumbnail && (
              <div style={{ font: `bold 41px/1.1 ${serif}`, marginTop: 12 }}>
                {card.name}
                <div
                  style={{
                    font: `bold 26px/1.2 ${sans}`,
                    marginTop: 4,
                    color: berry,
                  }}
                >
                  {card.rarity}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {!thumbnail && frame >= 136 && (
        <div
          style={{
            position: "absolute",
            top: 1390,
            left: 128,
            right: 166,
            textAlign: "center",
            font: `bold 40px/1.25 ${sans}`,
            color: cream,
            borderRadius: 20,
            padding: "18px 10px",
            background: berry,
          }}
        >
          Find @PurrrfolioBot in Telegram
        </div>
      )}
    </AbsoluteFill>
  );
};

const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(frame, [0, 8], [0, 1], {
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
        bottom: 287,
        left: 126,
        right: 172,
        padding: "15px 25px",
        color: "#fff9f1",
        background: "#301821f5",
        borderRadius: 22,
        textAlign: "center",
        textWrap: "balance",
        font: `bold 43px/1.16 ${sans}`,
      }}
    >
      {cue.text}
    </div>
  ) : null;
};

const musicVolume = (frame: number) => {
  const duck = 10 ** (-3 / 20);
  return interpolate(frame, [0, 8, 580, 598], [1, duck, duck, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

export const DessertDinner: React.FC = () => (
  <AbsoluteFill>
    <Tablecloth />
    <Audio
      src={staticFile(`audio/generated/${run}-music.wav`)}
      volume={musicVolume}
    />
    <Sequence from={8}>
      <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
    </Sequence>
    <Sequence durationInFrames={105}>
      <Opening />
    </Sequence>
    <Sequence from={97} durationInFrames={130}>
      <Fade>
        <Arrival card={cards.pie} />
      </Fade>
    </Sequence>
    <Sequence from={219} durationInFrames={224}>
      <Fade>
        <Arrival card={cards.donut} costume />
      </Fade>
    </Sequence>
    <Sequence from={435}>
      <Fade>
        <Spread />
      </Fade>
    </Sequence>
    <BurnedCaption />
  </AbsoluteFill>
);

export const MenuThumb: React.FC = () => (
  <AbsoluteFill>
    <Tablecloth />
    <Spread thumbnail />
  </AbsoluteFill>
);

export const PortraitThumb: React.FC = () => (
  <AbsoluteFill>
    <Tablecloth />
    <Heading top={345} size={109}>
      Dessert RSVPs
    </Heading>
    <div
      style={{
        position: "absolute",
        top: 565,
        left: 178,
        width: 686,
        height: 848,
        overflow: "hidden",
        borderRadius: "48% 48% 10% 10%",
        border: "7px solid #b55c4f",
        boxShadow: "0 24px 40px #431b24a0",
      }}
    >
      <Img
        src={art(cards.donut)}
        style={{ position: "absolute", width: 1090, left: -202, top: -235 }}
      />
    </div>
  </AbsoluteFill>
);
