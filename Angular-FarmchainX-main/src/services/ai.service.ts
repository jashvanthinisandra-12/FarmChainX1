// src/services/ai.service.ts
export interface CropInfo {
  name: string;
  season: string;
  cultivation: string;
  pesticides: string;
  marketPrice: string;
  demand?: string;
}

// Mock database of crops
const mockCrops: CropInfo[] = [
  {
    name: 'paddy',
    season: 'Kharif',
    cultivation: 'Water-intensive, requires flood irrigation',
    pesticides: 'Use NPK fertilizers, pesticides for stem borer',
    marketPrice: '₹25/kg',
    demand: 'High'
  },
  {
    name: 'wheat',
    season: 'Rabi',
    cultivation: 'Well-drained loamy soil, moderate water',
    pesticides: 'Use fungicides for rust',
    marketPrice: '₹22/kg',
    demand: 'Medium'
  },
  {
    name: 'maize',
    season: 'Kharif',
    cultivation: 'Sandy loam, requires irrigation',
    pesticides: 'Corn borer treatment recommended',
    marketPrice: '₹20/kg',
    demand: 'High'
  },
  {
    name: 'tomato',
    season: 'Rabi',
    cultivation: 'Well-drained soil, moderate watering',
    pesticides: 'Fungal spray every 10 days',
    marketPrice: '₹30/kg',
    demand: 'High'
  },
  {
    name: 'potato',
    season: 'Rabi',
    cultivation: 'Loamy soil, cool climate',
    pesticides: 'Blight spray recommended',
    marketPrice: '₹18/kg',
    demand: 'Medium'
  },
  {
    name: 'mango',
    season: 'Summer',
    cultivation: 'Sandy loam, minimal irrigation once grown',
    pesticides: 'Neem oil spray for pests',
    marketPrice: '₹120/kg',
    demand: 'High'
  }
];

// Fetch crop info (simulate API call)
export async function fetchCropInfo(cropName: string): Promise<CropInfo | null> {
  // simulate network delay
  await new Promise((res) => setTimeout(res, 300));
  return mockCrops.find(c => c.name.toLowerCase() === cropName.toLowerCase()) || null;
}

// Format crop info for the UI
export function formatCropInfo(crop: CropInfo | null) {
  if (!crop) return null;
  return {
    name: crop.name,
    season: crop.season,
    cultivation: crop.cultivation,
    pesticides: crop.pesticides,
    marketPrice: crop.marketPrice,
    demand: crop.demand
  };
}
