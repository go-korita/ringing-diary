import type { CSSProperties } from "react";

type SpriteCharacterProps = {
  sprite: string;
  frameRatio: number;
  alt: string;
  className?: string;
};

export function SpriteCharacter({
  sprite,
  frameRatio,
  alt,
  className = "",
}: SpriteCharacterProps) {
  return (
    <div
      aria-label={alt}
      className={`sprite-character ${className}`.trim()}
      role="img"
      style={
        {
          ["--sprite-image" as "--sprite-image"]: `url(${sprite})`,
          ["--frame-ratio" as "--frame-ratio"]: String(frameRatio),
        } as CSSProperties
      }
    />
  );
}
