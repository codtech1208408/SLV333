export type PageRoute = 'home' | 'download' | 'about' | 'offers';

export type LanguageCode =
  | 'English'
  | 'Hindi'
  | 'Telugu'
  | 'Tamil'
  | 'Kannada'
  | 'Malayalam'
  | 'Marathi'
  | 'Gujarati'
  | 'Bengali'
  | 'Punjabi'
  | 'Odia';

export interface GameRateItem {
  id: string;
  name: string;
  rate: string;
  subtitle?: string;
  icon: 'diamond' | 'link' | 'star' | 'layers' | 'hash';
}

export interface FeatureItem {
  id: string;
  title: string;
  description?: string;
  icon: string;
}
