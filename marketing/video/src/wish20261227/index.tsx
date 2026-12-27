import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import shots from "./shots.json";
import captions from "./captions/en.json";
import catalog from "../../../../src/main/resources/catalog/cards.json";

const run = "youtube-full-20261227-sunday-01";
const cards = catalog.cards.filter((c) => c.themeId === "christmas-new-year");
const gallery = shots.slice(1, 7).flatMap((s) => s.cards);
if (
  cards.length !== 20 ||
  gallery.length !== cards.length ||
  cards.some((c) => !gallery.includes(c.id)) ||
  shots.some((s) => s.cards.length > 4)
)
  throw Error("Incomplete seasonal gallery");
const serif = "Georgia, serif";
const sans = '"Avenir Next", "Trebuchet MS", sans-serif';
const gold = "#ffd38a",
  ivory = "#fff1d6",
  ink = "#132337";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const Card = ({
  id,
  width,
  label = true,
}: {
  id: string;
  width: number;
  label?: boolean;
}) => {
  const c = cards.find((card) => card.id === id);
  if (!c) throw Error(id);
  return (
    <div style={{ width, textAlign: "center" }}>
      <Img
        src={staticFile(c.imagePath.replace(/^\/assets\//, ""))}
        style={{
          display: "block",
          width,
          height: width * 1.5,
          borderRadius: width * 0.05,
          boxShadow: "0 10px 24px #030e1c88",
        }}
      />
      {label && (
        <div
          style={{
            font: "800 26px " + sans,
            letterSpacing: 3,
            marginTop: 15,
            color: ivory,
          }}
        >
          {c.rarity}
        </div>
      )}
    </div>
  );
};
const Studio = () => (
  <AbsoluteFill>
    <Img
      src={staticFile("host/purrrfolio-anchor-outro.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, transparent 33%,#14182755 46%,#0c1a2cec 66%,#10243afa)",
      }}
    />
  </AbsoluteFill>
);
const Paper = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at 42% 40%,#465378,#192e49 60%,#101d31)",
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage: "radial-gradient(#ffe3b719 1px,transparent 1.8px)",
        backgroundSize: "13px 13px",
      }}
    />
  </AbsoluteFill>
);
const Intro = () => (
  <AbsoluteFill>
    <Studio />
    <div
      style={{
        position: "absolute",
        right: 85,
        top: 276,
        width: 875,
        textAlign: "center",
      }}
    >
      <div style={{ font: "800 31px " + sans, letterSpacing: 6, color: gold }}>
        SUNDAY PAWCAST
      </div>
      <div style={{ font: "bold 127px/1.06 " + serif, margin: "36px 0" }}>
        A midnight
        <br />
        <i style={{ color: gold }}>wish</i>
      </div>
      <div style={{ font: "italic 44px " + serif }}>with Purrcy</div>
    </div>
  </AbsoluteFill>
);
const Gallery = ({ index }: { index: number }) => {
  const shot = shots[index];
  const width = shot.cards.length === 4 ? 409 : 448;
  return (
    <AbsoluteFill>
      <Paper />
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 82,
          font: "800 24px " + sans,
          letterSpacing: 4,
          color: gold,
        }}
      >
        CHRISTMAS &amp; NEW YEAR / COLLECTION GALLERY
      </div>
      <div
        style={{
          position: "absolute",
          top: 83,
          left: 80,
          font: "bold 62px " + serif,
        }}
      >
        {shot.title}
      </div>
      <div
        style={{
          position: "absolute",
          top: 74,
          right: 84,
          font: "italic 44px " + serif,
          color: gold,
        }}
      >
        Page {index} of 6
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: shot.cards.length === 4 ? 42 : 70,
          position: "absolute",
          width: "100%",
          top: shot.cards.length === 4 ? 213 : 181,
        }}
      >
        {shot.cards.map((id) => (
          <Card key={id} id={id} width={width} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const Dates = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ left: -168 }}>
      <Studio />
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 922, top: 206, width: 920 }}>
      <div style={{ font: "800 28px " + sans, letterSpacing: 5, color: gold }}>
        20 CARDS / COLLECTION GALLERY
      </div>
      <div style={{ font: "bold 72px " + serif, margin: "24px 0 65px" }}>
        Christmas &amp; New Year
      </div>
      <div style={{ font: "800 29px " + sans, color: gold, letterSpacing: 4 }}>
        RANDOM DRAWS
      </div>
      <div style={{ font: "bold 52px " + sans, margin: "12px 0 42px" }}>
        Dec 16, 2026 – Jan 15, 2027
      </div>
      <div
        style={{
          borderTop: "2px solid #ffd38a88",
          paddingTop: 42,
          font: "800 29px " + sans,
          color: gold,
          letterSpacing: 4,
        }}
      >
        COLLECTION COMPLETION
      </div>
      <div style={{ font: "bold 60px " + serif, marginTop: 14 }}>
        5 free packs
      </div>
      <div style={{ font: "italic 40px " + serif, marginTop: 12 }}>
        Once per collection version
      </div>
    </div>
  </AbsoluteFill>
);
const Pair = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ left: -168 }}>
      <Studio />
    </AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: 890,
        top: 76,
        width: 988,
        textAlign: "center",
      }}
    >
      <div style={{ font: "800 25px " + sans, letterSpacing: 5, color: gold }}>
        PURRCY’S PAIR / COLLECTION GALLERY
      </div>
      <div style={{ font: "bold 63px " + serif, margin: "18px 0 34px" }}>
        Which pair would you keep?
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 46 }}>
        {shots[8].cards.map((id) => (
          <Card key={id} id={id} width={405} />
        ))}
      </div>
    </div>
  </AbsoluteFill>
);
const Episode = () => {
  const f = useCurrentFrame();
  const i = shots.findIndex((s) => f < s.end);
  const shot = shots[i];
  const cap = captions.find(
    (c) => c.startMs <= (f * 1000) / 30 && (f * 1000) / 30 < c.endMs,
  );
  const fade = interpolate(
    f,
    [shot.start, shot.start + 5, shot.end - 6, shot.end - 1],
    [0.24, 1, 1, 0.24],
    clamp,
  );
  return (
    <AbsoluteFill style={{ background: ink, color: ivory }}>
      <AbsoluteFill style={{ opacity: fade }}>
        {i === 0 ? (
          <Intro />
        ) : i === 7 ? (
          <Dates />
        ) : i === 8 ? (
          <Pair />
        ) : (
          <Gallery index={i} />
        )}
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: 144,
          width: "100%",
          boxSizing: "border-box",
          background: "#0c1829f7",
          borderTop: "2px solid #f4c58788",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          font: "650 46px/1.17 " + sans,
          padding: "0 96px",
          textWrap: "balance",
        }}
      >
        {cap?.text}
      </div>
      <Audio
        src={staticFile("audio/generated/" + run + "-music.wav")}
        volume={(frame) =>
          interpolate(
            frame,
            [6, 16, 2495, 2510],
            [1, 10 ** (-3 / 20), 10 ** (-3 / 20), 1],
            clamp,
          )
        }
      />
      <Sequence from={12} layout="none">
        <Audio src={staticFile("audio/generated/" + run + "-voice.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};
const WishPoster = () => (
  <AbsoluteFill style={{ color: ivory, background: ink }}>
    <AbsoluteFill style={{ left: -132 }}>
      <Studio />
    </AbsoluteFill>
    <div
      style={{
        position: "absolute",
        top: 224,
        left: 590,
        width: 275,
        font: "bold 73px/1.08 " + serif,
        textShadow: "0 4px 15px #0c192b",
      }}
    >
      One
      <br />
      secret
      <br />
      <i style={{ color: gold }}>wish</i>
    </div>
    <div style={{ position: "absolute", right: 38, top: 62 }}>
      <Card id="christmas-new-year-rooftop-wish" width={397} label={false} />
    </div>
  </AbsoluteFill>
);
const PairPoster = () => (
  <AbsoluteFill style={{ color: ivory }}>
    <Paper />
    <div
      style={{
        position: "absolute",
        left: 62,
        top: 232,
        font: "bold 79px/1.08 " + serif,
      }}
    >
      Spot the
      <br />
      <i style={{ color: gold }}>helper</i>
    </div>
    <div
      style={{
        position: "absolute",
        right: 46,
        top: 73,
        display: "flex",
        gap: 28,
      }}
    >
      {shots[8].cards.map((id) => (
        <Card key={id} id={id} width={382} label={false} />
      ))}
    </div>
  </AbsoluteFill>
);
const Root = () => (
  <>
    <Composition
      id="MidnightWish"
      component={Episode}
      durationInFrames={2580}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="WishPoster"
      component={WishPoster}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="PairPoster"
      component={PairPoster}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
  </>
);
registerRoot(Root);
