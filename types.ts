export interface Sticker {
  id: string;
  url: string; // The base64 or blob URL of the image
  prompt: string;
  style: StickerStyle;
  isTransparent: boolean;
  createdAt: number;
}

export enum StickerStyle {
  ANIME = '日系動漫風格',
  CUTE_MASCOT = 'Q版吉祥物',
  PIXEL_ART = '像素藝術',
  AMERICAN_CARTOON = '美式卡通',
  HAND_DRAWN = '手繪塗鴉',
  THREE_D_RENDER = '3D 黏土渲染'
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'me';
  type: 'text' | 'sticker';
  content: string; // text content or sticker url
  timestamp: Date;
}

export interface GenerationConfig {
  prompt: string;
  style: StickerStyle;
}