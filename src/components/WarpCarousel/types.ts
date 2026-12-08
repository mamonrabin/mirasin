
import * as React from "react";

export type WarpCardDetail =
  | "slider"
  | "ring"
  | "wave"
  | "cross"
  | "none";

export interface WarpCard {
  title: string;
  value: string;
  unit?: string;
  footer?: string;
  mesh?: string[];
  numeral?: [string, string];
  glow?: string;
  detail?: WarpCardDetail;
  accent?: string;
  labels?: string[];
}

export interface WarpCarouselProps {
  cards?: WarpCard[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  autoplay?: boolean;
  interval?: number;
  step?: number;
  background?: string;
  glow?: string;
  warp?: number;
  font?: string;
  seconds?: number;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}
