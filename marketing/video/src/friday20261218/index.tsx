import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  interpolate,
  registerRoot,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./captions/en.json";

const run = "youtube-short-20261218-friday-01";
const art = staticFile("cards/christmas-new-year-sooty-pawprints.png");
const gold = "#ffcf86";
const cream = "#fff3d8";
const green = "#0b332c";
const red = "#a42924";
const serif = "Georgia, serif";
const sans = '"Avenir Next", "Trebuchet MS", sans-serif';
const ease = (x: number, a: number, b: number) => {
  const p = interpolate(x, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return p * p * (3 - 2 * p);
};

const Page: React.FC<React.PropsWithChildren> = ({ children }) => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at 40% 35%, #255c4c, #092e28 68%, #051f1f)",
      fontFamily: sans,
      color: cream,
      textAlign: "center",
    }}
  >
    <AbsoluteFill
      style={{
        inset: 42,
        width: "auto",
        height: "auto",
        border: "3px solid #ffcf8666",
        borderRadius: 60,
      }}
    />
    {Array.from({ length: 48 }, (_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: 68 + ((i * 271) % 944),
          top: 66 + ((i * 199) % 1770),
          color: gold,
          opacity: 0.18,
          fontSize: i % 4 === 0 ? 34 : 16,
        }}
      >
        ✦
      </div>
    ))}
    {children}
  </AbsoluteFill>
);

const Label: React.FC<{ top: number; title: string; size?: number }> = ({
  top,
  title,
  size = 37,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      width: "100%",
      fontWeight: 800,
      fontSize: size,
      color: gold,
      letterSpacing: 5,
      textTransform: "uppercase",
    }}
  >
    ✦ {title} ✦
  </div>
);
const Head: React.FC<{ top: number; title: string; size?: number }> = ({
  top,
  title,
  size = 99,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      width: "100%",
      fontFamily: serif,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.06,
      letterSpacing: -3,
    }}
  >
    {title}
  </div>
);

// Camera positions are expressed in a 400 × 600 reference view of the original card.
const Lens: React.FC<{
  x: number;
  y: number;
  zoom: number;
  top?: number;
  round?: boolean;
}> = ({ x, y, zoom, top = 415, round }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 105,
      width: 850,
      height: 850,
      overflow: "hidden",
      borderRadius: round ? "50%" : "420px 420px 50px 50px",
      border: "10px solid " + gold,
      boxShadow: "0 0 0 8px #714122, 0 0 0 11px #ffdd93, 0 35px 70px #03161599",
    }}
  >
    <Img
      src={art}
      style={{
        position: "absolute",
        left: 425 - x * zoom,
        top: 425 - y * zoom,
        width: 400 * zoom,
      }}
    />
  </div>
);
const Card: React.FC<{ width: number; top: number; angle: number }> = ({
  width,
  top,
  angle,
}) => (
  <Img
    src={art}
    style={{
      position: "absolute",
      left: (1080 - width) / 2,
      top,
      width,
      borderRadius: 25,
      transform: "rotate(" + angle + "deg)",
      boxShadow: "0 28px 65px #001612aa",
    }}
  />
);
const ClosePoster = () => (
  <Page>
    <Label top={352} title="Christmas mystery" />
    <Head top={435} title="Santa has paws?" size={104} />
    <Lens top={626} x={183} y={309} zoom={2.93} />
  </Page>
);
const CardPoster = () => (
  <Page>
    <Head top={341} title="Who left tracks?" size={103} />
    <Card top={523} width={674} angle={-4} />
  </Page>
);

const lines = [
  "Since when does Santa have paws?",
  "Soot by the fireplace.",
  "The trail led to the presents.",
  "“Lift one paw, please.”",
  "Investigation over.",
  "I’d keep this little detective.",
  "Look for Sooty Pawprints in Purrrfolio.",
  "Find @PurrrfolioBot in Telegram.",
];
const Story = () => {
  const f = useCurrentFrame();
  const pan = ease(f, 168, 264);
  const paw = ease(f, 279, 294);
  const tilt = ease(f, 390, 403);
  const reveal = ease(f, 470, 485);
  const end = ease(f, 703, 716);
  const cue = captions.findIndex(
    (c) => c.startMs <= (f * 1000) / 30 && c.endMs > (f * 1000) / 30,
  );
  const i = f >= 711 ? 7 : cue;
  return (
    <Page>
      <Audio src={staticFile("audio/generated/" + run + "-ducked.wav")} />
      <Sequence from={6}>
        <Audio src={staticFile("audio/generated/" + run + "-voice.wav")} />
      </Sequence>
      {reveal < 1 && (
        <AbsoluteFill style={{ opacity: 1 - reveal }}>
          <Label top={148} title="Christmas mystery" />
          <Head
            top={225}
            title={paw > 0.5 ? "The detective" : "Santa’s tracks?"}
          />
          <Lens
            x={204 + 71 * pan - 138 * paw}
            y={313 + 38 * ease(f, 0, 165) - 87 * pan + 42 * paw}
            zoom={2.78 + 0.57 * ease(f, 0, 165) + 1.12 * pan - 0.52 * paw}
            round
          />
          <div
            style={{
              position: "absolute",
              top: 1100,
              left: 268,
              background: red,
              border: "6px double " + cream,
              padding: "14px 35px",
              fontSize: 61,
              fontWeight: 900,
              letterSpacing: 5,
              transform: "rotate(-8deg) scale(" + (1.4 - 0.4 * tilt) + ")",
              opacity: tilt,
              boxShadow: "0 14px 20px #30100b66",
            }}
          >
            CASE CLOSED
          </div>
        </AbsoluteFill>
      )}
      {reveal > 0 && (
        <AbsoluteFill style={{ opacity: reveal }}>
          <Label top={149} title="Christmas & New Year" size={33} />
          <Head top={218} title="Uncommon" size={84} />
          <Card
            width={622}
            top={357 + 70 * (1 - reveal)}
            angle={-4 + 4 * ease(f, 478, 705)}
          />
          <div
            style={{
              position: "absolute",
              top: 1610,
              width: "100%",
              fontSize: 39,
              color: gold,
              fontWeight: 650,
              opacity: end,
            }}
          >
            Dec 16, 2026 – Jan 15, 2027
          </div>
        </AbsoluteFill>
      )}
      {i >= 0 && (
        <div
          style={{
            position: "absolute",
            left: 82,
            top: 1356,
            width: 896,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "19px 31px 24px",
              borderRadius: 26,
              background: cream,
              color: green,
              fontWeight: 800,
              fontSize: i === 7 ? 66 : 59,
              lineHeight: 1.13,
              maxWidth: 820,
              textWrap: "balance",
            }}
          >
            {lines[i]}
          </div>
        </div>
      )}
    </Page>
  );
};
const portrait = { fps: 30, width: 1080, height: 1920 };
const Root = () => (
  <>
    <Composition
      id="Pawprints"
      component={Story}
      durationInFrames={870}
      {...portrait}
    />
    <Composition
      id="ClosePoster"
      component={ClosePoster}
      durationInFrames={1}
      {...portrait}
    />
    <Composition
      id="CardPoster"
      component={CardPoster}
      durationInFrames={1}
      {...portrait}
    />
  </>
);
registerRoot(Root);
