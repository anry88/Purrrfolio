import "../index.css";
import {Composition, registerRoot} from "remotion";
import {AuroraCloseLook, AuroraThumbnailCard, AuroraThumbnailSky} from "./AuroraCloseLook";

const Root: React.FC = () => <>
  <Composition id="AuroraCloseLookWednesday20261014" component={AuroraCloseLook} durationInFrames={960} fps={30} width={1080} height={1920} />
  <Composition id="AuroraThumbnailSky" component={AuroraThumbnailSky} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="AuroraThumbnailCard" component={AuroraThumbnailCard} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;

registerRoot(Root);
