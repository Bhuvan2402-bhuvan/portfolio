export interface PhotoItem {
  id: number;
  url: string;
  category: string;
  likes: string;
  title: string;
}

export const initialPhotos: PhotoItem[] = [
  {
    "id": 2,
    "url": "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
    "category": "Cyber Neon",
    "likes": "512",
    "title": "Guntur Neon Nights"
  },
  {
    "id": 3,
    "url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    "category": "Minimalist Shadows",
    "likes": "219",
    "title": "Archways & Golden Rays"
  },
  {
    "id": 4,
    "url": "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80",
    "category": "Sky & Silhouette",
    "likes": "408",
    "title": "Solitude under Dusk"
  },
  {
    "id": 5,
    "url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
    "category": "Moody Landscapes",
    "likes": "614",
    "title": "Mist Clad Mountains"
  },
  {
    "id": 6,
    "url": "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80",
    "category": "Aesthetic Contrast",
    "likes": "289",
    "title": "Light Streams in Dark"
  }
];
