import type { Atmosphere } from "../types";
import "./AtmosphereLayer.css";

interface Props {
  atmosphere: Atmosphere;
}

export function AtmosphereLayer({ atmosphere }: Props) {
  return (
    <div
      className="atmosphere-layer"
      style={{
        backgroundColor: atmosphere.backgroundColor ?? "#0A0A0A",
        backgroundImage: atmosphere.backgroundImage
          ? `url(${atmosphere.backgroundImage})`
          : undefined,
        opacity: atmosphere.opacity ?? 1,
        transition: `all ${atmosphere.transition ?? 1}s ease`,
      }}
    />
  );
}
