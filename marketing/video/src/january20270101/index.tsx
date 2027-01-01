import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import cues from "./captions/en.json";

const run = "youtube-short-20270101-calendar-rollover-01";
const cream = "#fff0cf",
  gold = "#ffc972",
  ink = "#102442";
const step = (f: number, a: number, n = 14) => {
  const t = Math.min(1, Math.max(0, (f - a) / n));
  return t * t * (3 - 2 * t);
};
const art = (id: string) => staticFile("cards/" + id + ".png");
const Panel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        textAlign: "center",
        fontFamily: '"Avenir Next",sans-serif',
        fontWeight: 700,
        color: cream,
        background:
          "radial-gradient(ellipse at 44% 44%, #316087, #112b50 55%, #091830 88%)",
        overflow: "hidden",
      }}
    >
      {Array.from({ length: 66 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (i * 257) % 1080,
            top: ((i * 179 + f * (0.32 + (i % 4) * 0.1)) % 2000) - 50,
            color: i % 4 ? cream : gold,
            fontSize: i % 4 ? 22 : 41,
            opacity: 0.22 + 0.18 * Math.sin(i + f / 24),
          }}
        >
          {i % 4 ? "•" : "✦"}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          inset: 38,
          border: "2px solid #f5cc8655",
          borderRadius: 80,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};
const Line = ({
  y,
  size,
  children,
  small = false,
}: {
  y: number;
  size: number;
  children: React.ReactNode;
  small?: boolean;
}) => (
  <div
    style={{
      position: "absolute",
      top: y,
      width: "100%",
      fontSize: size,
      letterSpacing: small ? 5 : -2,
      color: small ? gold : cream,
      fontFamily: small ? "inherit" : "Georgia,serif",
      lineHeight: 1.1,
      textShadow: "0 5px 10px #06132d",
    }}
  >
    {children}
  </div>
);
const Card = ({
  id,
  x,
  y,
  w,
  angle = 0,
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  angle?: number;
}) => (
  <Img
    src={art(id)}
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - w * 0.75,
      width: w,
      transform: "rotate(" + angle + "deg)",
      boxShadow: "0px 15px 36px #0006",
      borderRadius: w * 0.07,
    }}
  />
);
const Arch = ({
  id,
  y,
  w,
  zoom = 1,
}: {
  id: string;
  y: number;
  w: number;
  zoom?: number;
}) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: (1080 - w) / 2,
      width: w,
      height: w * 1.05,
      borderRadius: "50% 50% 6% 6%",
      overflow: "hidden",
      border: "9px solid " + gold,
      boxShadow: "0 0 0 9px #112849,0 0 0 11px #ebc27b,0 30px 60px #0005",
    }}
  >
    <Img
      src={art(id)}
      style={{
        position: "absolute",
        width: "126%",
        left: "-13%",
        top: "-28%",
        transform: "scale(" + zoom + ")",
      }}
    />
  </div>
);
const captions = [
  "My cat made a resolution.",
  "More time outside.",
  "January takes over.",
  "He made it to the windowsill.",
  "Winter had a better idea.",
  "Bring the snow inside.",
  "Both can drop this month.",
  "Who would you collect?",
];
const Story = () => {
  const f = useCurrentFrame(),
    at = (f * 1000) / 30;
  const cue = cues.findIndex((c) => at >= c.startMs && at < c.endMs);
  const open = step(f, 92),
    change = step(f, 260, 17),
    pair = step(f, 411, 17),
    equal = step(f, 586, 17),
    bye = step(f, 788, 16);
  return (
    <Panel>
      <Audio src={staticFile("audio/generated/" + run + "-ducked.wav")} />
      <Sequence from={9}>
        <Audio src={staticFile("audio/generated/" + run + "-voice.wav")} />
      </Sequence>
      {open < 1 && (
        <AbsoluteFill style={{ opacity: 1 - open }}>
          <Line y={155} size={41} small>
            NEW YEAR’S PLAN
          </Line>
          <Line y={235} size={105}>
            Go outside more.
          </Line>
          <Arch id="december" y={422} w={828} zoom={1 + f * 0.0007} />
        </AbsoluteFill>
      )}
      {open > 0 && pair < 1 && (
        <AbsoluteFill style={{ opacity: open * (1 - pair) }}>
          {["december", "january"].map((id, i) => (
            <AbsoluteFill
              key={id}
              style={{ transform: "translateY(" + (i - change) * 1920 + "px)" }}
            >
              <Line y={134} size={40} small>
                {i ? "NOW   /   COMMON" : "BEFORE   /   RARE"}
              </Line>
              <Line y={198} size={78}>
                {i ? "January only" : "December only"}
              </Line>
              {i === 0 && <Card id={id} x={540} y={855} w={700} />}
            </AbsoluteFill>
          ))}
          {change > 0 && change < 1 && (
            <div
              style={{
                position: "absolute",
                top: 1920 * (1 - change) - 14,
                width: "100%",
                height: 28,
                background: gold,
                boxShadow: "0 0 26px #fff7bf",
              }}
            />
          )}
        </AbsoluteFill>
      )}
      {bye < 1 && (
        <AbsoluteFill style={{ opacity: 1 - bye }}>
          {pair > 0 && (
            <AbsoluteFill style={{ opacity: pair }}>
              <Line y={162} size={40} small>
                {equal < 0.5 ? "STILL HERE   /   EPIC" : "CALENDAR CATS"}
              </Line>
              <Line y={237} size={76}>
                {equal < 0.5 ? "Winter stays" : "Pick your favorite"}
              </Line>
            </AbsoluteFill>
          )}
          {change > 0 && (
            <Card
              id="january"
              x={540 - 285 * pair + 19 * equal}
              y={855 + 1920 * (1 - change) - 45 * pair}
              w={700 - 306 * pair + 60 * equal}
              angle={-6 * (pair - equal)}
            />
          )}
          {pair > 0 && (
            <Card
              id="season-winter"
              x={1430 - 725 * pair + 97 * equal}
              y={810}
              w={613 - 159 * equal}
              angle={3 * (pair - equal)}
            />
          )}
          {equal > 0 && (
            <AbsoluteFill style={{ opacity: equal }}>
              {["Common", "Epic"].map((rarity, i) => (
                <div
                  key={rarity}
                  style={{
                    position: "absolute",
                    width: 510,
                    left: 19 + i * 528,
                    top: 1190,
                    fontSize: 47,
                    color: gold,
                  }}
                >
                  {rarity}
                  <div style={{ fontSize: 40, color: cream }}>
                    {i ? "Dec – Feb" : "January only"}
                  </div>
                </div>
              ))}
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}
      {bye > 0 && (
        <AbsoluteFill style={{ opacity: bye }}>
          <Line y={246} size={45} small>
            CALENDAR CATS
          </Line>
          <Line y={320} size={117}>
            Purrrfolio
          </Line>
          <div
            style={{
              position: "absolute",
              top: 515,
              left: 175,
              height: 730,
              width: 730,
              borderRadius: 400,
              overflow: "hidden",
              border: "9px solid " + gold,
            }}
          >
            <Img
              src={staticFile("host/purrrfolio-anchor-outro.png")}
              style={{ height: "100%", position: "absolute", left: -22 }}
            />
          </div>
          <Line y={1345} size={69}>
            Find @PurrrfolioBot
          </Line>
          <Line y={1450} size={64}>
            in Telegram
          </Line>
        </AbsoluteFill>
      )}
      {cue >= 0 && (
        <div
          style={{
            position: "absolute",
            opacity: 1 - bye,
            top: 1445,
            left: 85,
            right: 85,
            background: cream,
            color: ink,
            fontSize: 62,
            lineHeight: 1.13,
            textWrap: "balance",
            padding: "20px 28px 26px",
            borderRadius: 32,
            boxShadow: "0 10px 15px #05163080",
          }}
        >
          {captions[cue]}
        </div>
      )}
    </Panel>
  );
};
const Close = () => (
  <Panel>
    <Arch id="january" y={407} w={895} />
    <Line y={1417} size={92}>
      Outside enough?
    </Line>
  </Panel>
);
const Duo = () => (
  <Panel>
    <Line y={415} size={88}>
      Two snow cheats
    </Line>
    <Card id="january" x={309} y={993} w={497} angle={-7} />
    <Card id="season-winter" x={757} y={1038} w={493} angle={7} />
  </Panel>
);
const portrait = { width: 1080, height: 1920, fps: 30 };
const Root = () => (
  <>
    <Composition
      {...portrait}
      id="Sill"
      component={Story}
      durationInFrames={900}
    />
    <Composition
      {...portrait}
      id="Window"
      component={Close}
      durationInFrames={1}
    />
    <Composition {...portrait} id="Pair" component={Duo} durationInFrames={1} />
  </>
);
registerRoot(Root);
