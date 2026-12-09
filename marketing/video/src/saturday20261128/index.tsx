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
import captions from "../../../runs/youtube-short-20261128-saturday-01/captions/en.json";

const run = "youtube-short-20261128-saturday-01";
const dimensions = { width: 1080, height: 1920, fps: 30 };
const art = "cards/astronaut.png";
const cream = "#fff2dc";
const signal = "#a8eadf";
const gold = "#ffd49c";
const display = "Georgia, serif";
const sans = "Arial, sans-serif";
const mono = "Menlo, monospace";
const revealFrame = 351;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#101227", color: cream }}>
    <Img
      src={staticFile(art)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        filter: "blur(45px)",
        opacity: 0.23,
        transform: "scale(1.15)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(160deg, #100a24a0, #10203566 50%, #131126)",
      }}
    />
  </AbsoluteFill>
);

const Headline: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      color: cream,
      font: `bold 94px/0.99 ${display}`,
      letterSpacing: -4,
    }}
  >
    {children}
  </div>
);

const Header: React.FC<{ revealed: boolean }> = ({ revealed }) => (
  <div style={{ position: "absolute", left: 86, right: 100, top: 195 }}>
    <div
      style={{
        color: signal,
        font: `bold 24px/1 ${mono}`,
        letterSpacing: 5,
        marginBottom: 23,
      }}
    >
      {revealed ? "PURRRFOLIO / SPACE" : "●  MISSION CONTROL"}
    </div>
    <Headline>{revealed ? "Astronaut" : "A very serious spacewalk"}</Headline>
  </div>
);

const MissionPortrait: React.FC = () => {
  const frame = useCurrentFrame();
  const wave = interpolate(frame, [255, 273], [0, 1], clamp);
  const lookDown = interpolate(
    frame,
    [91, 144, 240, 271],
    [0, 154, 154, 0],
    clamp,
  );
  const scale = interpolate(frame, [0, 250], [1, 1.065], clamp) + wave * 0.04;

  return (
    <div
      style={{
        position: "absolute",
        left: 79,
        top: 444,
        width: 881,
        height: 797,
        overflow: "hidden",
        borderRadius: 29,
        border: "3px solid #90cfcb",
        boxShadow: "0 18px 65px #050815bf",
      }}
    >
      <Img
        src={staticFile(art)}
        style={{
          position: "absolute",
          left: -91 + wave * 42,
          top: -235 - lookDown + wave * 15,
          width: 1060,
          transform: `scale(${scale})`,
          transformOrigin: "42% 42%",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 32,
          left: 32,
          borderRadius: 5,
          padding: "12px 15px",
          background: "#0e2032e8",
          color: signal,
          font: `bold 22px/1 ${mono}`,
          letterSpacing: 2,
        }}
      >
        ORBIT CAM
      </div>
    </div>
  );
};

const Checklist: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = [
    { label: "Handrail", at: 80 },
    { label: "Earth below", at: 139 },
    { label: "Wave to Earth", at: 277 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: 1274,
        left: 90,
        width: 864,
        display: "flex",
        gap: 14,
      }}
    >
      {rows.map(({ label, at }) => {
        const checked = frame >= at;
        const emphasis = at === 277 && checked;
        return (
          <div
            key={label}
            style={{
              flex: 1,
              padding: "17px 8px",
              textAlign: "center",
              borderRadius: 8,
              border: `2px solid ${emphasis ? gold : "#7cb0b278"}`,
              background: emphasis ? gold : "#131c30",
              color: emphasis ? "#232141" : cream,
              font: `bold 24px/1.1 ${mono}`,
            }}
          >
            {checked ? "✓ " : "○ "}
            {at === 277 && !checked ? "Task 03" : label}
          </div>
        );
      })}
    </div>
  );
};

const CardReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [0, 13], [22, 0], clamp);
  const intro = interpolate(frame, [0, 11], [0.32, 1], clamp);

  return (
    <AbsoluteFill
      style={{ opacity: intro, transform: `translateY(${lift}px)` }}
    >
      <Img
        src={staticFile(art)}
        style={{
          position: "absolute",
          left: 260,
          top: 381,
          width: 550,
          borderRadius: 25,
          boxShadow: "0 24px 75px #020719c7",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 1248,
          left: 112,
          right: 128,
          textAlign: "center",
          color: gold,
          font: `bold 29px/1.2 ${mono}`,
          letterSpacing: 4,
        }}
      >
        EPIC / SPACE
      </div>
    </AbsoluteFill>
  );
};

const Subtitle: React.FC = () => {
  const time = (1000 * useCurrentFrame()) / dimensions.fps;
  const line = captions.find(
    ({ startMs, endMs }) => time >= startMs && time < endMs,
  );
  const text =
    line?.text ?? (time >= 20933 ? "Find @PurrrfolioBot in Telegram" : null);
  return (
    text && (
      <div
        style={{
          position: "absolute",
          left: 103,
          top: 1444,
          width: 815,
          textAlign: "center",
          boxSizing: "border-box",
          padding: "19px 28px",
          background: "#101827ed",
          border: "2px solid #a1d1d99c",
          borderRadius: 21,
          color: "#fffaf3",
          font: `bold 45px/1.14 ${sans}`,
        }}
      >
        {text}
      </div>
    )
  );
};

const Spacewalk: React.FC = () => {
  const frame = useCurrentFrame();
  const revealed = frame >= revealFrame;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Header revealed={revealed} />
      {revealed ? (
        <Sequence from={revealFrame}>
          <CardReveal />
        </Sequence>
      ) : (
        <>
          <MissionPortrait />
          <Checklist />
        </>
      )}
      <Subtitle />
      <Audio
        src={staticFile(`audio/generated/${run}-music.wav`)}
        volume={(audioFrame) =>
          interpolate(
            audioFrame,
            [6, 14, 632, 647],
            [1, 0.708, 0.708, 1],
            clamp,
          )
        }
      />
      <Sequence from={7}>
        <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
      </Sequence>
    </AbsoluteFill>
  );
};

const WaveThumbnail: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <div
      style={{
        position: "absolute",
        top: 492,
        left: 53,
        width: 974,
        height: 1088,
        overflow: "hidden",
        borderRadius: 37,
      }}
    >
      <Img
        src={staticFile(art)}
        style={{ position: "absolute", width: 1190, left: -99, top: -237 }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(#120d25ae, transparent 23%, transparent 83%, #16132f)",
        }}
      />
    </div>
    <div style={{ position: "absolute", left: 128, right: 116, top: 348 }}>
      <div
        style={{
          color: signal,
          font: `bold 25px/1 ${mono}`,
          letterSpacing: 5,
          marginBottom: 22,
        }}
      >
        ● INCOMING TRANSMISSION
      </div>
      <Headline>Hi from orbit</Headline>
    </div>
  </AbsoluteFill>
);

const PostcardThumbnail: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <div
      style={{
        position: "absolute",
        top: 317,
        left: 74,
        right: 74,
        height: 1294,
        borderRadius: 40,
        background: "linear-gradient(150deg, #32274d, #161b33)",
        border: "3px solid #bfc9de8c",
      }}
    />
    <div style={{ position: "absolute", top: 396, left: 134, right: 124 }}>
      <span
        style={{ color: gold, font: `bold 23px ${mono}`, letterSpacing: 5 }}
      >
        SPACE / POSTCARD
      </span>
      <div style={{ marginTop: 20 }}>
        <Headline>One small wave</Headline>
      </div>
    </div>
    <Img
      src={staticFile(art)}
      style={{
        position: "absolute",
        top: 589,
        left: 253,
        width: 574,
        transform: "rotate(-6deg)",
        borderRadius: 24,
        boxShadow: "0 26px 65px #060611b8",
      }}
    />
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition
      id="SaturdaySpacewalk"
      component={Spacewalk}
      durationInFrames={765}
      {...dimensions}
    />
    <Composition
      id="OrbitWaveThumbnail"
      component={WaveThumbnail}
      durationInFrames={1}
      {...dimensions}
    />
    <Composition
      id="OrbitPostcardThumbnail"
      component={PostcardThumbnail}
      durationInFrames={1}
      {...dimensions}
    />
  </>
);

registerRoot(Root);
