export interface ReelItem {
  id: number;
  title: string;
  views: string;
  duration: string;
  coverUrl: string;
  instagramUrl?: string;
}

export const initialReels: ReelItem[] = [
  {
    "id": 2,
    "title": "Golden Hour Macro Magic behind the Lens",
    "views": "24K",
    "duration": "0:45",
    "coverUrl": "https://images.unsplash.com/photo-1533038590840-1cde6b66b72d?auto=format&fit=crop&w=400&q=80",
    "instagramUrl": "https://www.instagram.com/phonetastic_visions_/"
  },
  {
    "id": 3,
    "title": "Mobile Visual Storytelling - Composition Secrets",
    "views": "18K",
    "duration": "0:59",
    "coverUrl": "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=400&q=80",
    "instagramUrl": "https://www.instagram.com/phonetastic_visions_/"
  }
];
