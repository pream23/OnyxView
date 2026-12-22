// Shared texture/skin catalog matching the backend ALLOWED_TEXTURES list.
export const TEXTURES = [
  {
    name: 'Natural Oak',
    category: 'Wood Finish',
    description: 'Warm light oak grain',
    swatchBackground:
      'repeating-linear-gradient(92deg, #d7b892 0px, #d7b892 6px, #cfa97c 7px, #dabc97 14px, #c89f6f 15px, #d7b892 22px)',
    previewSurface: '#d5b38a',
    previewSecondary: '#be9565',
    previewBorder: '#9e7648',
    overlayColor: 'rgba(213, 179, 138, 0.24)',
    imageFilter: 'sepia(0.14) saturate(1.06) brightness(1.01)',
    patternType: 'wood',
    textDark: true,
  },
  {
    name: 'Walnut Wood',
    category: 'Wood Finish',
    description: 'Deep espresso walnut grain',
    swatchBackground:
      'repeating-linear-gradient(92deg, #6d4c35 0px, #6d4c35 6px, #5d3e29 7px, #75533b 13px, #533622 15px, #6d4c35 22px)',
    previewSurface: '#684730',
    previewSecondary: '#4d3320',
    previewBorder: '#3a2517',
    overlayColor: 'rgba(92, 58, 33, 0.42)',
    imageFilter: 'sepia(0.32) brightness(0.76) contrast(1.08)',
    patternType: 'wood',
    textDark: false,
  },
  {
    name: 'White Matte',
    category: 'Matte Lacquer',
    description: 'Crisp satin chalk white',
    swatchBackground: 'linear-gradient(135deg, #f8f8f6 0%, #efeeea 60%, #e5e4df 100%)',
    previewSurface: '#f2f1ed',
    previewSecondary: '#e2e0da',
    previewBorder: '#c9c6be',
    overlayColor: 'rgba(248, 248, 246, 0.34)',
    imageFilter: 'saturate(0.22) brightness(1.12) contrast(0.95)',
    patternType: 'matte',
    textDark: true,
  },
  {
    name: 'Black Matte',
    category: 'Matte Lacquer',
    description: 'Architectural charcoal black',
    swatchBackground: 'linear-gradient(135deg, #333437 0%, #242528 55%, #1a1b1e 100%)',
    previewSurface: '#2c2d30',
    previewSecondary: '#1f2023',
    previewBorder: '#121315',
    overlayColor: 'rgba(28, 29, 32, 0.56)',
    imageFilter: 'grayscale(0.9) brightness(0.56) contrast(1.18)',
    patternType: 'matte',
    textDark: false,
  },
  {
    name: 'Grey Fabric',
    category: 'Upholstery',
    description: 'Tightly woven slate linen',
    swatchBackground:
      'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 4px), repeating-linear-gradient(90deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 2px, transparent 2px, transparent 4px), #8f9398',
    previewSurface: '#8d9196',
    previewSecondary: '#73777c',
    previewBorder: '#5a5e63',
    overlayColor: 'rgba(130, 134, 140, 0.36)',
    imageFilter: 'grayscale(0.75) brightness(0.92) contrast(1.03)',
    patternType: 'fabric',
    textDark: false,
  },
  {
    name: 'Beige Fabric',
    category: 'Upholstery',
    description: 'Soft warm sand weave',
    swatchBackground:
      'repeating-linear-gradient(0deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 2px, transparent 2px, transparent 4px), repeating-linear-gradient(90deg, rgba(120,100,76,0.09) 0px, rgba(120,100,76,0.09) 2px, transparent 2px, transparent 4px), #d8cbb8',
    previewSurface: '#d7c9b6',
    previewSecondary: '#c1b098',
    previewBorder: '#a6937a',
    overlayColor: 'rgba(216, 203, 184, 0.22)',
    imageFilter: 'sepia(0.18) saturate(0.82) brightness(1.02)',
    patternType: 'fabric',
    textDark: true,
  },
];

export const DEFAULT_TEXTURE = 'Natural Oak';

export function getTextureByName(name) {
  return TEXTURES.find((t) => t.name === name) || TEXTURES[0];
}

// Maps furniture product names from MySQL to local studio image assets.
export function getFurnitureImage(name = '') {
  const normalized = name.toLowerCase().trim();
  if (normalized.includes('sofa')) return '/images/sofa.jpg';
  if (normalized.includes('bed')) return '/images/bed.jpg';
  if (normalized.includes('wardrobe')) return '/images/wardrobe.jpg';
  if (normalized.includes('table') || normalized.includes('desk')) return '/images/study-table.jpg';
  return '/images/sofa.jpg';
}

export function getFurnitureSubtitle(name = '') {
  const normalized = name.toLowerCase().trim();
  if (normalized.includes('sofa')) return 'Living Room Seating';
  if (normalized.includes('bed')) return 'Bedroom Centerpiece';
  if (normalized.includes('wardrobe')) return 'Modular Storage Unit';
  if (normalized.includes('table') || normalized.includes('desk')) return 'Workspace Essential';
  return 'Custom Furniture Piece';
}
