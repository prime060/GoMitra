import { KnowledgeEntry } from '../types/gokul';

export const GRANTHA_ENTRIES: KnowledgeEntry[] = [
  {
    id: 'grantha-desi-cow',
    title: 'Indigenous Dairy Breeds (Gir & Sahiwal)',
    category: 'Indigenous Cattle Breeds',
    summary:
      'Indigenous Indian cows are naturally adapted to tropical heat, local fodder, and tick stress. Balanced rations and clean water sustain healthy lactation over many years.',
    evidenceLevel: 'Veterinary Standard',
    sourceLabel: 'ICAR – NBAGR (nbagr.res.in)',
    appRoute: '/library',
  },
  {
    id: 'grantha-bullock-shakti',
    title: 'Go Shakti — Importance of Working Bullocks',
    category: 'Bullock Utility',
    summary:
      'Breeds such as Kangayam and Hallikar anchor zero-fossil rural transport, ploughing, and traditional oil pressing. Training improves gradually with rest and positive handling.',
    evidenceLevel: 'Agricultural Practice',
    sourceLabel: 'ICAR Publications (icar.gov.in)',
    appRoute: '/nutrition',
  },
  {
    id: 'grantha-gomaya',
    title: 'Zero-Waste Gomaya Cycle',
    category: 'Environmental Sustainability',
    summary:
      'Fresh cow dung can be balanced between fuel (dung cakes/logs), living soil cultures (Jeevamrita), compost, and future biogas—rather than selling it all away.',
    evidenceLevel: 'Documented Traditional Knowledge',
    sourceLabel: 'MNRE Biogas & Natural Farming Manuals',
    appRoute: '/vision',
  },
  {
    id: 'grantha-jeevamrita',
    title: 'Jeevamrita — Living Microbial Soil Culture',
    category: 'Agricultural Preparations',
    summary:
      'Prepared from cow dung, gomutra, jaggery, pulse flour, clean water, and undisturbed soil. Results vary by soil condition, moisture, and crop rotation.',
    evidenceLevel: 'Documented Traditional Knowledge',
    sourceLabel: 'Government Natural Farming Manuals',
    appRoute: '/library',
  },
  {
    id: 'grantha-legume-fodder',
    title: 'Lucerne vs Grass Fodders',
    category: 'Animal Nutrition',
    summary:
      'Lucerne is a protein-rich legume fodder (not a grass), complementing energy-rich grasses like Napier and Jowar for balanced daily cattle rations.',
    evidenceLevel: 'Veterinary Standard',
    sourceLabel: 'ICAR – NDRI & NDDB (nddb.coop)',
    appRoute: '/nutrition',
  },
  {
    id: 'grantha-go-seva',
    title: 'Go Seva & Mandir Traditions',
    category: 'Cultural Traditions',
    summary:
      'Daily Puja and gentle Go Seva nurture routine, respect, and bonding with animals—distinct from scientific yield claims.',
    evidenceLevel: 'Cultural Heritage',
    sourceLabel: 'Bharatiya Samskriti Tradition',
    appRoute: '/vision',
  },
  {
    id: 'grantha-vanam',
    title: 'Responsible Forest Resource Gathering',
    category: 'Environmental Sustainability',
    summary:
      'Collect only fallen wood, dry biomass, and renewable bamboo while leaving native forest ecosystems healthy and undisturbed.',
    evidenceLevel: 'Agricultural Practice',
    sourceLabel: 'TNAU Agritech Portal',
    appRoute: '/surabhi',
  },
];
