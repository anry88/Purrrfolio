import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "../../../runs/youtube-short-20261201-calendar-rollover-01/captions/en.json";
import { autumn, december, november, winter } from "./cards";
import type { CalendarCard } from "./cards";

export const fps = 30;
export const seconds = 32;
const run = "youtube-short-20261201-calendar-rollover-01";
const paper = "#fff6e3";
const serif = "Georgia, serif";
const sans = "Arial, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const loc = (card: CalendarCard) => staticFile(`cards/${card.id}.png`);
const host = () => staticFile("host/purrrfolio-anchor.png");
const frameAt = (ms: number) => Math.round((ms * fps) / 1000);
const monthlyTurn = frameAt(5905) - 6;
const outside = frameAt(11685) - 8;
const seasonTurn = frameAt(14622) - 6;
const choice = frameAt(22478) - 5;

const Backdrop: React.FC<{ card: CalendarCard }> = ({ card }) => (
  <AbsoluteFill
    style={{ overflow: "hidden", backgroundColor: card.background }}
  >
    <Img
      src={loc(card)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        filter: "blur(54px)",
        opacity: 0.39,
        transform: "scale(1.15)",
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${card.background}ee, ${card.background}18 43%, ${card.background}f7 92%)`,
      }}
    />
  </AbsoluteFill>
);

const Heading: React.FC<{ topic: string; children: ReactNode }> = ({
  topic,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      top: 163,
      left: 96,
      width: 828,
      textAlign: "center",
    }}
  >
    <div
      style={{
        color: "#f8deb2",
        font: `bold 25px ${sans}`,
        letterSpacing: 6,
        marginBottom: 24,
        textTransform: "uppercase",
      }}
    >
      {topic}
    </div>
    <div style={{ font: `bold 79px/1.03 ${serif}`, letterSpacing: -3 }}>
      {children}
    </div>
  </div>
);

const TransitionLabel: React.FC<{
  before: CalendarCard;
  after: CalendarCard;
  current: CalendarCard;
}> = ({ before, after, current }) => (
  <div
    style={{
      position: "absolute",
      top: 312,
      left: 111,
      width: 798,
      display: "flex",
      gap: 22,
      justifyContent: "center",
      alignItems: "center",
      font: `bold 29px ${sans}`,
    }}
  >
    <span style={{ color: before.id === current.id ? paper : "#d4c6bb" }}>
      {before.name}
    </span>
    <span style={{ color: current.tint, fontSize: 43, lineHeight: 1 }}>→</span>
    <span style={{ color: after.id === current.id ? paper : "#d4c6bb" }}>
      {after.name}
    </span>
  </div>
);

const CardPortrait: React.FC<{ card: CalendarCard; style: CSSProperties }> = ({
  card,
  style,
}) => (
  <Img
    src={loc(card)}
    style={{
      position: "absolute",
      borderRadius: 24,
      objectFit: "contain",
      boxShadow: "0 30px 60px #140e1398",
      ...style,
    }}
  />
);

const Hero: React.FC<{
  card: CalendarCard;
  before: CalendarCard;
  after: CalendarCard;
  topic: string;
  headline: string;
  start: number;
  end: number;
  isNew?: boolean;
}> = ({ card, before, after, topic, headline, start, end, isNew = false }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [start, end], [1, 1.032], clamp);
  return (
    <AbsoluteFill style={{ color: paper }}>
      <Backdrop card={card} />
      <Heading topic={topic}>{headline}</Heading>
      <TransitionLabel before={before} after={after} current={card} />
      <CardPortrait
        card={card}
        style={{
          top: 402,
          left: 190,
          width: 640,
          height: 960,
          transform: `scale(${zoom})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 1403,
          left: 111,
          width: 798,
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: 17,
          color: card.tint,
          font: `bold 34px ${sans}`,
        }}
      >
        {card.rarity}
        <span aria-hidden>·</span>
        {card.window}
        <span
          style={{
            padding: "10px 15px",
            borderRadius: 9,
            color: "#272024",
            background: card.tint,
            fontSize: 21,
            textTransform: "uppercase",
            letterSpacing: 1.1,
          }}
        >
          {isNew ? "In drops now" : "Window closed"}
        </span>
      </div>
    </AbsoluteFill>
  );
};

const Choice: React.FC = () => (
  <AbsoluteFill style={{ color: paper }}>
    <Backdrop card={winter} />
    <Heading topic="The Calendar collection">Your first pick?</Heading>
    <CardPortrait
      card={december}
      style={{
        top: 410,
        left: 118,
        width: 361,
        height: 541,
        transform: "rotate(-4deg)",
      }}
    />
    <CardPortrait
      card={winter}
      style={{
        top: 460,
        left: 535,
        width: 361,
        height: 541,
        transform: "rotate(4deg)",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 1038,
        left: 103,
        width: 812,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 26,
        textAlign: "center",
      }}
    >
      {[december, winter].map((card) => (
        <div key={card.id} style={{ font: `bold 49px/1.12 ${serif}` }}>
          {card.name}
          <div
            style={{
              marginTop: 9,
              color: card.tint,
              font: `bold 27px/1.15 ${sans}`,
            }}
          >
            {card.rarity} · {card.window}
          </div>
        </div>
      ))}
    </div>
    <div
      style={{
        position: "absolute",
        top: 1256,
        left: 161,
        width: 694,
        height: 192,
        background: "#fff2d8",
        color: "#222b38",
        borderRadius: 26,
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "22px 28px",
        boxSizing: "border-box",
        boxShadow: "0 15px 45px #0b152b77",
      }}
    >
      <Img
        src={host()}
        style={{
          height: 135,
          width: 135,
          objectFit: "cover",
          objectPosition: "50% 44%",
          borderRadius: "50%",
          border: "3px solid #b9774f",
        }}
      />
      <div>
        <div style={{ font: `bold 42px ${sans}` }}>@PurrrfolioBot</div>
        <div style={{ marginTop: 8, font: `28px ${sans}` }}>
          Find it in Telegram
        </div>
      </div>
    </div>
  </AbsoluteFill>
);

const burnText = [
  "November had the right idea.",
  "Warm mug. Watch the snow.",
  "December spotted a bare branch.",
  "Apparently, it was an emergency.",
  "Autumn sent the last leaves flying.",
  "Winter brought a town in a snow globe.",
  "December this month. Winter through February.",
  "Which would you collect first?",
  "Find @PurrrfolioBot in Telegram.",
];

const BurnedCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const ms = (frame * 1000) / fps;
  const index = captions.findIndex(
    ({ startMs, endMs }) => ms >= startMs && ms < endMs,
  );
  if (index < 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 102,
        top: 1528,
        width: 815,
        minHeight: 112,
        padding: "18px 30px",
        boxSizing: "border-box",
        borderRadius: 21,
        display: "grid",
        placeItems: "center",
        background: "#121721f4",
        color: "#fff8e9",
        border: "2px solid #f9dfae75",
        textAlign: "center",
        font: `bold 48px/1.13 ${sans}`,
        textWrap: "balance",
      }}
    >
      {burnText[index]}
    </div>
  );
};

const Sweep: React.FC<{ start: number; children: ReactNode }> = ({
  start,
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const edge = interpolate(frame, [start, start + 13], [110, -10], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        clipPath: `polygon(${edge + 7}% 0, 100% 0, 100% 100%, ${edge - 7}% 100%)`,
      }}
    >
      {children}
      {edge > -8 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background:
              "linear-gradient(90deg, #fff1cf 0 40%, #f0c786 50%, #fff1cf 60% 100%)",
            clipPath: `polygon(${edge + 7}% 0, ${edge + 7.7}% 0, ${edge - 6.3}% 100%, ${edge - 7}% 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const musicVolume = (frame: number) => {
  const ms = (frame * 1000) / fps;
  const envelope = captions.reduce((gain, cue) => {
    const distance = Math.max(cue.startMs - ms, ms - cue.endMs, 0);
    return Math.max(gain, 1 - Math.min(distance / 100, 1));
  }, 0);
  return Math.pow(10, (-3 * envelope) / 20);
};

export const DecemberShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#172942" }}>
      {frame < monthlyTurn + 14 && (
        <Hero
          card={november}
          before={november}
          after={december}
          topic="Inside the window"
          headline="Snow-watching duty"
          start={0}
          end={monthlyTurn}
        />
      )}
      {frame < outside + 14 && (
        <Sweep start={monthlyTurn}>
          <Hero
            card={december}
            before={november}
            after={december}
            topic="Inside the window"
            headline="Ornament alert"
            start={monthlyTurn}
            end={outside}
            isNew
          />
        </Sweep>
      )}
      {frame < seasonTurn + 14 && (
        <Sweep start={outside}>
          <Hero
            card={autumn}
            before={autumn}
            after={winter}
            topic="Outside the window"
            headline="One last gust"
            start={outside}
            end={seasonTurn}
          />
        </Sweep>
      )}
      {frame < choice + 14 && (
        <Sweep start={seasonTurn}>
          <Hero
            card={winter}
            before={autumn}
            after={winter}
            topic="Outside the window"
            headline="A whole snow town"
            start={seasonTurn}
            end={choice}
            isNew
          />
        </Sweep>
      )}
      <Sweep start={choice}>
        <Choice />
      </Sweep>
      <BurnedCaption />
      <Audio
        src={staticFile(`audio/generated/${run}-music.wav`)}
        volume={musicVolume}
      />
      <Sequence from={9}>
        <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
      </Sequence>
    </AbsoluteFill>
  );
};

const ThumbHeading: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      zIndex: 3,
      top: 337,
      left: 90,
      width: 900,
      color: paper,
      font: `bold 132px/0.98 ${serif}`,
      letterSpacing: -7,
      textAlign: "center",
      textShadow: "0 7px 28px #181414",
      textWrap: "balance",
    }}
  >
    {children}
  </div>
);

export const OrnamentThumb: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#513121" }}>
    <Img
      src={loc(december)}
      style={{
        position: "absolute",
        top: -266,
        left: -311,
        width: 1760,
        height: 2640,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(#271409b8 8%, #2f18089a 29%, #42211300 47%, #27140f00 73%, #2b140dbb 100%)",
      }}
    />
    <ThumbHeading>
      One bare
      <br />
      branch?
    </ThumbHeading>
  </AbsoluteFill>
);

export const CalendarThumb: React.FC = () => (
  <AbsoluteFill>
    <Backdrop card={december} />
    <ThumbHeading>
      Winter
      <br />
      moved in
    </ThumbHeading>
    <CardPortrait
      card={autumn}
      style={{
        top: 756,
        left: 120,
        width: 383,
        height: 574,
        transform: "rotate(-9deg)",
      }}
    />
    <CardPortrait
      card={winter}
      style={{
        top: 804,
        left: 583,
        width: 383,
        height: 574,
        transform: "rotate(8deg)",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 985,
        left: 474,
        width: 132,
        height: 132,
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        font: `bold 80px ${sans}`,
        background: "#ffe3a3",
        color: "#3c2318",
        boxShadow: "0 9px 24px #20150ea8",
      }}
    >
      →
    </div>
  </AbsoluteFill>
);
