import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const palette = {
  ink: "#1f273a",
  navy: "#17233d",
  cream: "#fff8e9",
  honey: "#f2bc63",
  amber: "#d77c37",
  green: "#8caf68",
  blue: "#7fa8cf",
  gold: "#dba33f",
};

const captions = [
  {
    start: 126,
    end: 177,
    text: "Good evening, cozy collectors.",
  },
  {
    start: 177,
    end: 274,
    text: "I'm Purrcy, your Sunday Purrrfolio host.",
  },
  {
    start: 290,
    end: 462,
    text: "Today, we're opening one pack, meeting three cat cards, and seeing why every pull matters.",
  },
  {
    start: 478,
    end: 606,
    text: "In Purrrfolio, each pack reveals three randomly rolled cards.",
  },
  {
    start: 606,
    end: 662,
    text: "So, let's open this one.",
  },
  {
    start: 677,
    end: 772,
    text: "First up is Blanket Burrito, a cozy Common.",
  },
  {
    start: 788,
    end: 918,
    text: "Next comes Yarn Keeper, an Uncommon from the Cozy Home collection.",
  },
  {
    start: 934,
    end: 1047,
    text: "And our final reveal is Fireplace Friend, a Rare.",
  },
  {
    start: 1047,
    end: 1177,
    text: "Your own pack will be different, and that surprise is part of the fun.",
  },
  {
    start: 1195,
    end: 1275,
    text: "Every card joins its themed collection.",
  },
  {
    start: 1275,
    end: 1416,
    text: "A new card moves your progress forward, while a duplicate still has value.",
  },
  {
    start: 1416,
    end: 1492,
    text: "Melt spare copies into craft points;",
  },
  {
    start: 1492,
    end: 1646,
    text: "different rarities give different amounts, and every fifteen points creates another pack.",
  },
  {
    start: 1664,
    end: 1851,
    text: "For a calm daily rhythm, claim one free card right away, then another every three hours.",
  },
  {
    start: 1851,
    end: 2042,
    text: "You can also place duplicates into Random Trade, browse the marketplace, and show off your gallery.",
  },
  {
    start: 2058,
    end: 2217,
    text: "Complete a full themed collection, and the game automatically rewards you with a pack.",
  },
  {
    start: 2234,
    end: 2303,
    text: "That's this week's Sunday Pawcast.",
  },
  {
    start: 2303,
    end: 2496,
    text: "Open Purrrfolio in Telegram, meet your next cat card, and tell us which collection I should cover next.",
  },
  {
    start: 2496,
    end: 2528,
    text: "I'm Purrcy.",
  },
  {
    start: 2528,
    end: 2618,
    text: "Stay cozy, and I'll see you next Sunday.",
  },
];

const Fade: React.FC<{ children: ReactNode; duration: number }> = ({
  children,
  duration,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 18, duration - 18, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const KenBurns: React.FC<{
  src: string;
  scaleFrom?: number;
  scaleTo?: number;
  xFrom?: number;
  xTo?: number;
}> = ({ src, scaleFrom = 1.03, scaleTo = 1.09, xFrom = 0, xTo = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [scaleFrom, scaleTo], {
    extrapolateRight: "clamp",
  });
  const x = interpolate(frame, [0, durationInFrames], [xFrom, xTo], {
    extrapolateRight: "clamp",
  });
  return (
    <Img
      src={src}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `translateX(${x}px) scale(${scale})`,
      }}
    />
  );
};

const GlassPanel: React.FC<{
  children: ReactNode;
  style?: CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      background: "rgba(255,248,233,0.9)",
      border: "2px solid rgba(255,255,255,0.72)",
      borderRadius: 30,
      boxShadow: "0 20px 70px rgba(30,23,18,0.22)",
      color: palette.ink,
      ...style,
    }}
  >
    {children}
  </div>
);

const BrandBug: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 42,
      left: 58,
      display: "flex",
      alignItems: "center",
      gap: 14,
      color: palette.cream,
      fontWeight: 800,
      fontSize: 25,
      letterSpacing: 2,
      textShadow: "0 2px 12px rgba(0,0,0,0.42)",
    }}
  >
    <span style={{ fontSize: 35 }}>🐾</span>
    PURRRFOLIO · SUNDAY PAWCAST
  </div>
);

const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();
  const active = captions.find((caption) => frame >= caption.start && frame < caption.end);
  if (!active) return null;
  const local = frame - active.start;
  const opacity = interpolate(local, [0, 7], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 240,
        right: 240,
        bottom: 48,
        display: "flex",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1330,
          borderRadius: 22,
          background: "rgba(17,24,39,0.86)",
          border: "1px solid rgba(255,255,255,0.28)",
          color: "white",
          padding: "14px 28px 16px",
          fontSize: 35,
          fontWeight: 650,
          lineHeight: 1.22,
          textAlign: "center",
          boxShadow: "0 12px 38px rgba(0,0,0,0.24)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = spring({ frame, fps: 30, config: { damping: 16 } });
  return (
    <Fade duration={540}>
      <AbsoluteFill style={{ background: "#1b2740" }}>
        <KenBurns
          src={staticFile("host/purrrfolio-anchor-pack.png")}
          scaleFrom={1.07}
          scaleTo={1.13}
          xFrom={-22}
          xTo={20}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(18,28,49,0.8) 0%, rgba(18,28,49,0.35) 46%, rgba(18,28,49,0.05) 72%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 92,
            top: 210,
            width: 650,
            color: "white",
            transform: `translateY(${(1 - pop) * 36}px)`,
            opacity: pop,
          }}
        >
          <div
            style={{
              color: palette.honey,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 4,
              marginBottom: 20,
            }}
          >
            MEET YOUR HOST
          </div>
          <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 0.9 }}>Purrcy</div>
          <div style={{ fontSize: 48, fontWeight: 700, marginTop: 18 }}>
            One pack. Three cards.
          </div>
          <div
            style={{
              width: 150,
              height: 8,
              borderRadius: 99,
              background: palette.honey,
              marginTop: 28,
            }}
          />
        </div>
        <BrandBug />
      </AbsoluteFill>
    </Fade>
  );
};

const PackScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.96 + Math.sin(frame / 14) * 0.04;
  return (
    <Fade duration={180}>
      <AbsoluteFill style={{ background: palette.navy }}>
        <KenBurns src={staticFile("host/purrrfolio-anchor-pack.png")} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            boxShadow: "inset 0 -180px 160px rgba(17,24,39,0.52)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 82,
            top: 120,
            transform: `scale(${pulse})`,
          }}
        >
          <GlassPanel style={{ padding: "24px 34px", textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: palette.amber }}>
              PACK OPENING
            </div>
            <div style={{ fontSize: 54, fontWeight: 900 }}>3 random cards</div>
          </GlassPanel>
        </div>
        <BrandBug />
      </AbsoluteFill>
    </Fade>
  );
};

const revealCards = [
  {
    src: "cards/blanket-burrito.png",
    name: "Blanket Burrito",
    rarity: "COMMON",
    color: palette.green,
  },
  {
    src: "cards/yarn-keeper.png",
    name: "Yarn Keeper",
    rarity: "UNCOMMON",
    color: palette.blue,
  },
  {
    src: "cards/fireplace-friend.png",
    name: "Fireplace Friend",
    rarity: "RARE",
    color: palette.gold,
  },
];

const RevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Fade duration={465}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 38%, #fff2c9 0%, #d99345 36%, #253452 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 74,
            width: "100%",
            textAlign: "center",
            color: "white",
            fontSize: 54,
            fontWeight: 900,
            textShadow: "0 4px 22px rgba(0,0,0,0.35)",
          }}
        >
          TODAY'S DEMO PACK
        </div>
        <div
          style={{
            position: "absolute",
            inset: "168px 105px 170px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 64,
          }}
        >
          {revealCards.map((card, index) => {
            const start = index * 150;
            const reveal = spring({
              frame: frame - start,
              fps: 30,
              config: { damping: 15, stiffness: 95 },
            });
            const y = interpolate(reveal, [0, 1], [190, 0]);
            const tilt = ["-5deg", "2deg", "5deg"][index];
            return (
              <div
                key={card.name}
                style={{
                  width: 410,
                  transform: `translateY(${y}px) rotate(${tilt}) scale(${0.7 + reveal * 0.3})`,
                  opacity: reveal,
                  textAlign: "center",
                }}
              >
                <Img
                  src={staticFile(card.src)}
                  style={{
                    width: 390,
                    height: 585,
                    objectFit: "cover",
                    borderRadius: 30,
                    border: `10px solid ${card.color}`,
                    boxShadow: "0 32px 70px rgba(27,22,16,0.38)",
                  }}
                />
                <div
                  style={{
                    marginTop: 20,
                    color: "white",
                    fontSize: 34,
                    fontWeight: 900,
                    textShadow: "0 3px 12px rgba(0,0,0,0.45)",
                  }}
                >
                  {card.name}
                </div>
                <div
                  style={{
                    display: "inline-block",
                    marginTop: 10,
                    borderRadius: 99,
                    background: card.color,
                    color: palette.navy,
                    padding: "8px 18px",
                    fontSize: 22,
                    fontWeight: 900,
                    letterSpacing: 2,
                  }}
                >
                  {card.rarity}
                </div>
              </div>
            );
          })}
        </div>
        <BrandBug />
      </AbsoluteFill>
    </Fade>
  );
};

const MechanicRow: React.FC<{
  icon: string;
  label: string;
  detail: string;
  delay: number;
}> = ({ icon, label, detail, delay }) => {
  const frame = useCurrentFrame();
  const reveal = spring({ frame: frame - delay, fps: 30, config: { damping: 17 } });
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "86px 1fr",
        gap: 18,
        alignItems: "center",
        transform: `translateX(${(1 - reveal) * 60}px)`,
        opacity: reveal,
      }}
    >
      <div style={{ fontSize: 57, textAlign: "center" }}>{icon}</div>
      <div>
        <div style={{ fontSize: 31, fontWeight: 900 }}>{label}</div>
        <div style={{ fontSize: 23, color: "#5d6471", marginTop: 4 }}>{detail}</div>
      </div>
    </div>
  );
};

const MechanicsScene: React.FC = () => (
  <Fade duration={420}>
    <AbsoluteFill style={{ background: palette.navy }}>
      <KenBurns
        src={staticFile("host/purrrfolio-anchor-mechanics.png")}
        scaleFrom={1.05}
        scaleTo={1.11}
        xFrom={-70}
        xTo={-25}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(20,30,51,0.08) 0%, rgba(20,30,51,0.14) 52%, rgba(20,30,51,0.72) 100%)",
        }}
      />
      <GlassPanel
        style={{
          position: "absolute",
          right: 70,
          top: 154,
          width: 590,
          padding: "34px 36px 38px",
        }}
      >
        <div style={{ color: palette.amber, fontSize: 24, fontWeight: 900, letterSpacing: 3 }}>
          EVERY CARD MATTERS
        </div>
        <div style={{ fontSize: 52, fontWeight: 900, margin: "8px 0 28px" }}>
          Keep it or use it
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <MechanicRow icon="✨" label="New card" detail="Advances collection progress" delay={20} />
          <MechanicRow icon="🧶" label="Duplicate" detail="Melt spare copies into craft points" delay={70} />
          <MechanicRow icon="📦" label="15 points" detail="Creates another pack" delay={120} />
        </div>
      </GlassPanel>
      <BrandBug />
    </AbsoluteFill>
  </Fade>
);

const RhythmScene: React.FC = () => {
  const frame = useCurrentFrame();
  const icons = [
    ["🎁", "Free card", "Every 3 hours"],
    ["🔄", "Random Trade", "Swap duplicates"],
    ["🏷️", "Marketplace", "Browse offers"],
    ["🖼️", "Gallery", "Share your collection"],
  ];
  return (
    <Fade duration={510}>
      <AbsoluteFill
        style={{
          background: "linear-gradient(135deg, #17243e 0%, #31536a 55%, #d8914f 140%)",
        }}
      >
        <div style={{ position: "absolute", left: 90, top: 132, color: "white" }}>
          <div style={{ color: palette.honey, fontSize: 24, fontWeight: 900, letterSpacing: 4 }}>
            A COZY DAILY RHYTHM
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, marginTop: 10 }}>
            More than pack openings
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: 300,
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 26,
          }}
        >
          {icons.map(([icon, label, detail], index) => {
            const reveal = spring({ frame: frame - index * 22, fps: 30, config: { damping: 15 } });
            return (
              <GlassPanel
                key={label}
                style={{
                  height: 350,
                  padding: 30,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  textAlign: "center",
                  transform: `translateY(${(1 - reveal) * 70}px)`,
                  opacity: reveal,
                }}
              >
                <div style={{ fontSize: 78 }}>{icon}</div>
                <div style={{ fontSize: 32, fontWeight: 900, marginTop: 16 }}>{label}</div>
                <div style={{ fontSize: 23, color: "#626a74", marginTop: 10 }}>{detail}</div>
              </GlassPanel>
            );
          })}
        </div>
        <BrandBug />
      </AbsoluteFill>
    </Fade>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = spring({ frame: frame - 12, fps: 30, config: { damping: 18 } });
  return (
    <Fade duration={525}>
      <AbsoluteFill style={{ background: palette.navy }}>
        <KenBurns
          src={staticFile("host/purrrfolio-anchor-outro.png")}
          scaleFrom={1.03}
          scaleTo={1.07}
          xFrom={-30}
          xTo={0}
        />
        <div
          style={{
            position: "absolute",
            right: 125,
            top: 210,
            width: 660,
            color: palette.navy,
            opacity: reveal,
            transform: `translateY(${(1 - reveal) * 40}px)`,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 3, color: "#95481f" }}>
            SEE YOU NEXT SUNDAY
          </div>
          <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.02, marginTop: 12 }}>
            Stay cozy.
            <br />Keep collecting.
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              marginTop: 34,
              borderRadius: 99,
              background: palette.navy,
              color: "white",
              padding: "16px 28px",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            🐾 Find @PurrrfolioBot
          </div>
        </div>
        <BrandBug />
      </AbsoluteFill>
    </Fade>
  );
};

export const SundayPilotVideo: React.FC = () => (
  <AbsoluteFill
    style={{
      background: palette.navy,
      fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
    }}
  >
    <Audio src={staticFile("audio/generated/youtube-full-20260927-sunday-01-music.wav")} />
    <Sequence from={120}>
      <Audio src={staticFile("audio/generated/youtube-full-20260927-sunday-01-voice.wav")} />
    </Sequence>
    <Sequence durationInFrames={540}>
      <IntroScene />
    </Sequence>
    <Sequence from={540} durationInFrames={180}>
      <PackScene />
    </Sequence>
    <Sequence from={720} durationInFrames={465}>
      <RevealScene />
    </Sequence>
    <Sequence from={1185} durationInFrames={420}>
      <MechanicsScene />
    </Sequence>
    <Sequence from={1605} durationInFrames={510}>
      <RhythmScene />
    </Sequence>
    <Sequence from={2115} durationInFrames={525}>
      <OutroScene />
    </Sequence>
    <CaptionBar />
  </AbsoluteFill>
);
