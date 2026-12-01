import type { CategoryId } from '../types';

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { id: 'missables', name: 'Missables', blurb: 'Get these before the story locks them away', icon: '⏳' },
  { id: 'story', name: 'Story Missions', blurb: 'Walkthroughs chapter by chapter', icon: '🎬' },
  { id: 'side', name: 'Side Missions', blurb: 'Questlines, strangers and side jobs', icon: '🧭' },
  { id: 'collectibles', name: 'Collectibles', blurb: 'WAiNK spots, No Flusher tags and more', icon: '📸' },
  { id: 'weapons', name: 'Weapons', blurb: 'Unique and custom weapon locations', icon: '🔫' },
  { id: 'vehicles', name: 'Vehicles', blurb: 'Rare cars, secret garages, tuners', icon: '🏎️' },
  { id: 'watches', name: 'Luxury Watches', blurb: 'All hidden watches and watch stores', icon: '⌚' },
  { id: 'money', name: 'Money', blurb: 'Make, fence and bank your cash', icon: '💰' },
  { id: 'activities', name: 'Activities', blurb: 'Racing, hunting, diving, gym', icon: '🎣' },
  { id: 'beginner', name: 'Beginner Tips', blurb: 'Settings, basics and known bugs', icon: '💡' },
  { id: 'cheats', name: 'Cheats & Trophies', blurb: 'Codes and trophy hunting', icon: '🏆' },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
