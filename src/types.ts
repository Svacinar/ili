export interface Story {
  id: string;
  title: string;
  author: string;
  cover: string;
  theme: { src: string; loop: boolean };
  chapters: Chapter[];
}

export interface Chapter {
  id: string;
  title?: string;
  atmosphere: Atmosphere;
  paragraphs: Paragraph[];
  interstitial?: Interstitial;
}

export interface Paragraph {
  id: string;
  text: string;
  style?: TextStyle;
  onEnter?: Effect[];
  onExit?: Effect[];
  timers?: TimerTrigger[];
}

export interface TimerTrigger {
  delay: number;
  effects: Effect[];
}

export type Effect =
  | { type: "playSound"; src: string; volume?: number; once?: boolean }
  | { type: "stopSound"; src: string; fadeOut?: number }
  | { type: "changeMusic"; src: string; crossfade?: number }
  | { type: "atmosphere"; atmosphere: Atmosphere }
  | { type: "textStyle"; style: TextStyle }
  | { type: "haptic"; pattern: "light" | "medium" | "heavy" };

export interface Atmosphere {
  backgroundColor?: string;
  backgroundImage?: string;
  opacity?: number;
  transition?: number;
}

export interface TextStyle {
  color?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: string;
  animation?: string;
}

export interface Interstitial {
  type: "image" | "text" | "animated";
  content: string;
  duration?: number;
  atmosphere?: Atmosphere;
}
