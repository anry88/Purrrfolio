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
import captions from "./captions/en.json";

const run = "youtube-short-20261226-saturday-01";
const pages = ["christmas-story", "storybook-comes-alive"].map((id) =>
  staticFile("cards/christmas-new-year-" + id + ".png"),
);
const gold = "#ffce78",
  ivory = "#fff1cf",
  wine = "#51162a";
const sans = '"Avenir Next", "Trebuchet MS", sans-serif';
const progress = (f: number, a: number, b: number) => {
  const t = interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return t * t * (3 - 2 * t);
};
const Cover: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at 50% 42%, #9c3040, #64162a 56%, #360d21 98%)",
      color: ivory,
      textAlign: "center",
      fontFamily: sans,
      overflow: "hidden",
    }}
  >
    <AbsoluteFill
      style={{
        background:
          "repeating-linear-gradient(42deg,#ffcba60a 0 2px,transparent 2px 5px),repeating-linear-gradient(-42deg,#0b081111 0 2px,transparent 2px 5px)",
      }}
    />
    {[34, 47].map((d) => (
      <div
        key={d}
        style={{
          position: "absolute",
          inset: d,
          border: (d === 34 ? 4 : 2) + "px solid #e7b56c99",
          borderRadius: 28,
        }}
      />
    ))}
    {[88, 1760].map((y) => (
      <div
        key={y}
        style={{
          position: "absolute",
          top: y,
          width: "100%",
          color: gold,
          fontSize: 46,
          letterSpacing: 15,
        }}
      >
        ✦ · ✦ · ✦
      </div>
    ))}
    {children}
  </AbsoluteFill>
);
const Heading = ({
  label,
  title,
  top = 183,
  size = 92,
}: {
  label: string;
  title: string;
  top?: number;
  size?: number;
}) => (
  <div style={{ position: "absolute", left: 52, right: 52, top }}>
    <div
      style={{
        fontSize: 34,
        fontWeight: 750,
        letterSpacing: 6,
        color: gold,
        textTransform: "uppercase",
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontFamily: "Georgia, serif",
        fontWeight: 700,
        fontSize: size,
        letterSpacing: -3,
        lineHeight: 1.08,
        marginTop: 14,
        textShadow: "0 6px 8px #310519",
      }}
    >
      {title}
    </div>
  </div>
);
const Picture = ({
  page,
  zoom = 1,
  top = 397,
}: {
  page: number;
  zoom?: number;
  top?: number;
}) => (
  <div
    style={{
      position: "absolute",
      left: 83,
      width: 914,
      height: 928,
      top,
      overflow: "hidden",
      borderRadius: "44% 44% 28px 28px / 23% 23% 28px 28px",
      boxShadow:
        "0 0 0 7px #fdd18c, 0 0 0 13px #893b30, 0 0 0 15px #ebbb76, 0 28px 46px #26091bbc",
    }}
  >
    <Img
      src={pages[page]}
      style={{
        position: "absolute",
        left: -98,
        top: page === 0 ? -194 : -244,
        width: 1110,
        transformOrigin: page === 0 ? "51% 41%" : "61% 49%",
        transform: "scale(" + zoom + ")",
      }}
    />
  </div>
);
const Pair = ({ top, arrival = 1 }: { top: number; arrival?: number }) => (
  <>
    {pages.map((src, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          width: 448,
          left: 79 + i * 474,
          top: top + i * 31 + (1 - arrival) * (i ? 136 : 80),
          transform: "rotate(" + (i ? 3 : -3) + "deg)",
        }}
      >
        <Img
          src={src}
          style={{
            width: "100%",
            display: "block",
            borderRadius: 20,
            boxShadow: "0 22px 42px #260311b0",
          }}
        />
        <div
          style={{
            marginTop: 27,
            fontSize: 36,
            color: gold,
            fontWeight: 750,
            letterSpacing: 4,
          }}
        >
          {i ? "MYTHIC" : "UNCOMMON"}
        </div>
      </div>
    ))}
  </>
);
const Close = () => (
  <Cover>
    <Heading label="Purrrfolio" title="One more page?" top={341} size={104} />
    <Picture page={1} top={576} zoom={1.02} />
  </Cover>
);
const Two = () => (
  <Cover>
    <Heading label="Purrrfolio" title="Past bedtime!" top={390} size={114} />
    <Pair top={638} />
  </Cover>
);
const lines = [
  "How I stay up late",
  "Grandma said I could stay up…",
  "A whole village!",
  "Seventeen…",
  "I lost count.",
  "On purpose.",
  "I’d collect both to keep the story together.",
  "Find @PurrrfolioBot in Telegram",
];
const Story = () => {
  const f = useCurrentFrame(),
    ms = (f * 1000) / 30;
  const turn = progress(f, 286, 302),
    reveal = progress(f, 518, 534);
  const cue = captions.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  const caption =
    f >= 672
      ? lines[7]
      : cue === 1 && f >= 158
        ? "…until I counted every window on the last page."
        : cue === 2 && f < 302
          ? "She turned the page…"
          : lines[cue];
  const count = Math.min(17, 1 + Math.floor(progress(f, 351, 412) * 16));
  return (
    <Cover>
      <Audio src={staticFile("audio/generated/" + run + "-ducked.wav")} />
      <Sequence from={6}>
        <Audio src={staticFile("audio/generated/" + run + "-voice.wav")} />
      </Sequence>
      {reveal < 1 && (
        <AbsoluteFill style={{ opacity: 1 - progress(f, 518, 526) }}>
          {turn > 0 && (
            <>
              <AbsoluteFill style={{ opacity: progress(f, 293, 301) }}>
                <Heading
                  label="The last page"
                  title={
                    f < 351
                      ? "All those windows!"
                      : f < 444
                        ? "Window " + count
                        : f < 472
                          ? "Wait…"
                          : "Window 1"
                  }
                  size={f < 351 ? 87 : 101}
                />
              </AbsoluteFill>
              <Picture
                page={1}
                zoom={
                  1 +
                  0.24 * progress(f, 304, 445) -
                  0.24 * progress(f, 470, 484)
                }
              />
            </>
          )}
          {turn < 1 && (
            <AbsoluteFill
              style={{
                transformOrigin: "5% 50%",
                transform: "perspective(2200px) rotateY(" + 91 * turn + "deg)",
                backfaceVisibility: "hidden",
                opacity: 1 - progress(f, 294, 302),
              }}
            >
              <AbsoluteFill style={{ opacity: 1 - progress(f, 284, 291) }}>
                <Heading
                  label="Christmas Story"
                  title={f < 96 ? "Bedtime loophole" : "Grandma’s deal"}
                />
              </AbsoluteFill>
              <Picture page={0} zoom={1.16 - 0.08 * progress(f, 0, 239)} />
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}
      {reveal > 0 && (
        <AbsoluteFill style={{ opacity: progress(f, 525, 534) }}>
          <Heading
            label="Christmas & New Year"
            title={f < 672 ? "One story, two cards" : "Purrrfolio"}
            size={f < 672 ? 85 : 106}
          />
          <Pair top={416} arrival={reveal} />
          <div
            style={{
              position: "absolute",
              top: 1248,
              width: "100%",
              fontWeight: 600,
              fontSize: 38,
            }}
          >
            Dec 16, 2026 – Jan 15, 2027
          </div>
        </AbsoluteFill>
      )}
      {caption && (
        <div
          style={{
            position: "absolute",
            top: 1390,
            left: 88,
            right: 88,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: ivory,
              color: wine,
              borderRadius: 26,
              padding: "20px 32px 24px",
              fontWeight: 800,
              fontSize: caption.length > 36 ? 54 : 65,
              lineHeight: 1.12,
              textWrap: "balance",
              boxShadow: "0 10px 22px #29081770",
            }}
          >
            {caption}
          </div>
        </div>
      )}
    </Cover>
  );
};
const portrait = { width: 1080, height: 1920, fps: 30 };
const Root = () => (
  <>
    <Composition
      {...portrait}
      id="Bedtime"
      component={Story}
      durationInFrames={825}
    />
    <Composition
      {...portrait}
      id="ClosePoster"
      component={Close}
      durationInFrames={1}
    />
    <Composition
      {...portrait}
      id="CardPoster"
      component={Two}
      durationInFrames={1}
    />
  </>
);
registerRoot(Root);
