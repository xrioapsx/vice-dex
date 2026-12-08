export type CategoryId =
  | 'story'
  | 'side'
  | 'collectibles'
  | 'missables'
  | 'weapons'
  | 'vehicles'
  | 'watches'
  | 'money'
  | 'activities'
  | 'beginner'
  | 'cheats';

export const REGIONS = [
  'Vice City',
  'Leonida Keys',
  'Grassrivers',
  'Port Gellhorn',
  'Ambrosia',
  'Mount Kalaga',
] as const;
export type Region = (typeof REGIONS)[number];

export interface Source {
  creator: string;
  title: string;
  url: string;
  platform: 'youtube' | 'instagram' | 'web';
  published?: string;
}

export interface ChecklistItem {
  name: string;
  /** Timestamp in the tip's video, e.g. "3:30" */
  time?: string;
  group?: string;
  note?: string;
  /** Links this row to another tip (e.g. a mission's walkthrough) or to a row of one ("tip-id#3"); the row then shares that tick */
  tipId?: string;
  /** Pictures for this row (map spot, item), paths under public/, e.g. "/img/watches/01-a.jpg" */
  images?: string[];
}

export interface Tip {
  id: string;
  title: string;
  category: CategoryId;
  summary: string;
  description: string;
  steps: string[];
  reward?: string;
  region?: Region | 'All regions';
  location?: string;
  chapter?: number;
  /** Highest chapter you can be in and still get it */
  missableBefore?: string;
  missable?: boolean;
  /** false = a roundup of things that have their own tips; it stays a guide but is left off the Checklist */
  checklist?: false;
  /** For missables: exactly what you lose, and a short plan to avoid losing it */
  miss?: { what: string[]; tip: string };
  character?: 'Jason' | 'Lucia' | 'Both';
  /** YouTube video id to embed */
  video?: { id: string; start?: string };
  /** 'full' = steps are complete in text; 'video' = exact spot shown in the video */
  detail: 'full' | 'video';
  items?: ChecklistItem[];
  sources: Source[];
  tags?: string[];
  /** Position in the story (story missions), used for sorting and prev/next */
  order?: number;
  /** Optional (side) mission rather than a required one */
  optional?: boolean;
  /** Ids of other tips covering the same quest or topic */
  related?: string[];
  dateAdded: string;
}
