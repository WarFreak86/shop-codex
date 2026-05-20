export type RenderLabProduct = {
  title: string;
  artist: string;
  price: string;
  compareAt?: string;
  href: string;
  image: string;
  badge?: string;
};

export type RenderLabCollection = {
  title: string;
  eyebrow: string;
  href: string;
  image: string;
};

export const renderLabProducts: RenderLabProduct[] = [
  {
    title: 'Chrome Rift',
    artist: 'Studio Render',
    price: '$49',
    compareAt: '$65',
    href: '/products/chrome-rift',
    badge: 'Sale',
    image:
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Neon Ronin',
    artist: 'Maya Sector',
    price: '$59',
    href: '/products/neon-ronin',
    badge: 'New',
    image:
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Afterglow Valley',
    artist: 'Northline Lab',
    price: '$54',
    href: '/products/afterglow-valley',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Signal Bloom',
    artist: 'Aria Vale',
    price: '$52',
    compareAt: '$62',
    href: '/products/signal-bloom',
    badge: 'Limited',
    image:
      'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Solar Archive',
    artist: 'Kade Monroe',
    price: '$57',
    href: '/products/solar-archive',
    image:
      'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Static Garden',
    artist: 'Lena Prism',
    price: '$48',
    href: '/products/static-garden',
    image:
      'https://images.unsplash.com/photo-1550684376-efcbd6e3f031?auto=format&fit=crop&w=900&q=80',
  },
];

export const renderLabCollections: RenderLabCollection[] = [
  {
    title: 'Gaming room essentials',
    eyebrow: 'Bestsellers',
    href: '/collections/gaming',
    image:
      'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Cinematic worlds',
    eyebrow: 'Collectors',
    href: '/collections/movies',
    image:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Anime energy',
    eyebrow: 'New arrivals',
    href: '/collections/anime',
    image:
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Nature and space',
    eyebrow: 'Room refresh',
    href: '/collections/nature',
    image:
      'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?auto=format&fit=crop&w=900&q=80',
  },
];

export const roomTiles = [
  {
    title: 'Gaming corner',
    href: '/blogs/inspiration/gaming-wall-art-guide',
    image:
      'https://images.unsplash.com/photo-1603481546579-65d935ba9cdd?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Studio desk',
    href: '/blogs/inspiration/studio-wall-setup',
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Living room gallery',
    href: '/blogs/inspiration/gallery-wall-metal-prints',
    image:
      'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?auto=format&fit=crop&w=900&q=80',
  },
];

export const creators = [
  {
    name: 'Maya Sector',
    style: 'Cyberpunk portrait systems and neon character studies',
    href: '/creators/maya-sector',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Northline Lab',
    style: 'Landscape color, space atmospheres, and cinematic gradients',
    href: '/creators/northline-lab',
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Aria Vale',
    style: 'Botanical abstractions built for bold interior palettes',
    href: '/creators/aria-vale',
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
  },
];
