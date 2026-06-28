import type { BowlParams } from '../state/params';

export type Preset = {
  id: string;
  params: BowlParams;
  thumbnail: string; // base64 JPEG data URL
  savedAt: number;
};
