import { staticFile } from "remotion";
import {
  renderPurrcy,
  type RigParameters,
} from "../../../../assets/marketing/purrcy-rig/v2/rig.mjs";

/** Reusable transparent character. Parent supplies time and audio/acting controls. */
export const PurrcyAvatar: React.FC<RigParameters> = (props) => (
  <div
    style={{ width: "100%", height: "100%" }}
    dangerouslySetInnerHTML={{
      __html: renderPurrcy({
        assetBase: staticFile("purrcy-rig/v2/art"),
        ...props,
      }),
    }}
  />
);
