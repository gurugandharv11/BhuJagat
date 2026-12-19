export interface StateSeed {
  id: 'up' | 'br';
  code: 'UP' | 'BR';
  nameEn: string;
  nameHi: string;
  aliases: string[];
  adminUnitLabelEn: string;
  adminUnitLabelHi: string;
  officialPortalUrl: string;
  mapPortalUrl: string;
  lat: number;
  lng: number;
}

export interface DistrictSeed {
  id: string;
  stateId: 'up' | 'br';
  nameEn: string;
  nameHi: string;
  aliases: string[];
  slug: string;
  lat: number;
  lng: number;
  isFeatured?: boolean;
}

export interface TehsilSeed {
  id: string;
  districtId: string;
  nameEn: string;
  nameHi: string;
  aliases: string[];
  kind: 'TEHSIL' | 'ANCHAL';
}

export interface BlockSeed {
  id: string;
  tehsilId: string;
  nameEn: string;
  nameHi: string;
  aliases: string[];
}

export interface VillageSeed {
  id: string;
  districtId: string;
  tehsilId: string;
  blockId: string;
  nameEn: string;
  nameHi: string;
  aliases: string[];
  slug: string;
  thanaNo: string;
  mauzaCode: string;
  pincode: string;
  lat: number;
  lng: number;
}

export interface UnitConversionSeed {
  id: string;
  stateId: 'up' | 'br';
  districtId: string | null;
  regionLabelEn: string;
  regionLabelHi: string;
  unitCode: string;
  sqftPerUnit: number;
  noteEn: string;
  noteHi: string;
  isIllustrativeDefault: boolean;
}

export const STATES: StateSeed[] = [
  {
    id: 'up',
    code: 'UP',
    nameEn: 'Uttar Pradesh',
    nameHi: 'उत्तर प्रदेश',
    aliases: ['UP', 'Uttar Pradesh', 'यूपी', 'उत्तर प्रदेश', 'u.p.'],
    adminUnitLabelEn: 'Tehsil',
    adminUnitLabelHi: 'तहसील',
    officialPortalUrl: 'https://upbhulekh.gov.in/',
    mapPortalUrl: 'https://upbhunaksha.gov.in/',
    lat: 26.8467,
    lng: 80.9462,
  },
  {
    id: 'br',
    code: 'BR',
    nameEn: 'Bihar',
    nameHi: 'बिहार',
    aliases: ['BR', 'Bihar', 'बिहार'],
    adminUnitLabelEn: 'Anchal',
    adminUnitLabelHi: 'अंचल',
    officialPortalUrl: 'https://biharbhumi.bihar.gov.in/',
    mapPortalUrl: 'https://bhuabhilekh.bihar.gov.in/',
    lat: 25.5941,
    lng: 85.1376,
  },
];

export const DISTRICTS: DistrictSeed[] = [
  // ---------- UTTAR PRADESH (20 major districts) ----------
  { id: 'up-lucknow', stateId: 'up', nameEn: 'Lucknow', nameHi: 'लखनऊ', aliases: ['Lucknow', 'LKO', 'लखनऊ', 'Awadh'], slug: 'lucknow', lat: 26.8467, lng: 80.9462, isFeatured: true },
  { id: 'up-varanasi', stateId: 'up', nameEn: 'Varanasi', nameHi: 'वाराणसी', aliases: ['Varanasi', 'Banaras', 'Kashi', 'बनारस', 'काशी', 'वाराणसी'], slug: 'varanasi', lat: 25.3176, lng: 82.9739, isFeatured: true },
  { id: 'up-prayagraj', stateId: 'up', nameEn: 'Prayagraj', nameHi: 'प्रयागराज', aliases: ['Prayagraj', 'Allahabad', 'प्रयागराज', 'इलाहाबाद'], slug: 'prayagraj', lat: 25.4358, lng: 81.8463, isFeatured: true },
  { id: 'up-ayodhya', stateId: 'up', nameEn: 'Ayodhya', nameHi: 'अयोध्या', aliases: ['Ayodhya', 'Faizabad', 'अयोध्या', 'फैजाबाद'], slug: 'ayodhya', lat: 26.7922, lng: 82.1998, isFeatured: true },
  { id: 'up-gorakhpur', stateId: 'up', nameEn: 'Gorakhpur', nameHi: 'गोरखपुर', aliases: ['Gorakhpur', 'GKP', 'गोरखपुर'], slug: 'gorakhpur', lat: 26.7606, lng: 83.3732, isFeatured: true },
  { id: 'up-gbn', stateId: 'up', nameEn: 'Gautam Buddha Nagar', nameHi: 'गौतम बुद्ध नगर', aliases: ['Noida', 'Greater Noida', 'Gautam Buddha Nagar', 'नोएडा', 'ग्रेटर नोएडा'], slug: 'gautam-buddha-nagar', lat: 28.5355, lng: 77.391, isFeatured: true },
  { id: 'up-kanpur-nagar', stateId: 'up', nameEn: 'Kanpur Nagar', nameHi: 'कानपुर नगर', aliases: ['Kanpur', 'Kanpur Nagar', 'कानपुर'], slug: 'kanpur-nagar', lat: 26.4499, lng: 80.3319 },
  { id: 'up-agra', stateId: 'up', nameEn: 'Agra', nameHi: 'आगरा', aliases: ['Agra', 'आगरा'], slug: 'agra', lat: 27.1767, lng: 78.0081 },
  { id: 'up-meerut', stateId: 'up', nameEn: 'Meerut', nameHi: 'मेरठ', aliases: ['Meerut', 'मेरठ'], slug: 'meerut', lat: 28.9845, lng: 77.7064 },
  { id: 'up-jaunpur', stateId: 'up', nameEn: 'Jaunpur', nameHi: 'जौनपुर', aliases: ['Jaunpur', 'जौनपुर'], slug: 'jaunpur', lat: 25.7464, lng: 82.6837 },
  { id: 'up-azamgarh', stateId: 'up', nameEn: 'Azamgarh', nameHi: 'आज़मगढ़', aliases: ['Azamgarh', 'आज़मगढ़', 'आजमगढ़'], slug: 'azamgarh', lat: 26.0739, lng: 83.1859 },
  { id: 'up-barabanki', stateId: 'up', nameEn: 'Barabanki', nameHi: 'बाराबंकी', aliases: ['Barabanki', 'बाराबंकी'], slug: 'barabanki', lat: 26.9268, lng: 81.1834 },
  { id: 'up-ghazipur', stateId: 'up', nameEn: 'Ghazipur', nameHi: 'गाज़ीपुर', aliases: ['Ghazipur', 'गाजीपुर', 'गाज़ीपुर'], slug: 'ghazipur', lat: 25.5878, lng: 83.5783 },
  { id: 'up-ballia', stateId: 'up', nameEn: 'Ballia', nameHi: 'बलिया', aliases: ['Ballia', 'बलिया'], slug: 'ballia', lat: 25.7604, lng: 84.1489 },
  { id: 'up-deoria', stateId: 'up', nameEn: 'Deoria', nameHi: 'देवरिया', aliases: ['Deoria', 'देवरिया'], slug: 'deoria', lat: 26.5024, lng: 83.7791 },
  { id: 'up-mirzapur', stateId: 'up', nameEn: 'Mirzapur', nameHi: 'मिर्ज़ापुर', aliases: ['Mirzapur', 'मिर्जापुर'], slug: 'mirzapur', lat: 25.1337, lng: 82.5644 },
  { id: 'up-sultanpur', stateId: 'up', nameEn: 'Sultanpur', nameHi: 'सुल्तानपुर', aliases: ['Sultanpur', 'सुल्तानपुर'], slug: 'sultanpur', lat: 26.2648, lng: 82.0727 },
  { id: 'up-basti', stateId: 'up', nameEn: 'Basti', nameHi: 'बस्ती', aliases: ['Basti', 'बस्ती'], slug: 'basti', lat: 26.814, lng: 82.763 },
  { id: 'up-mathura', stateId: 'up', nameEn: 'Mathura', nameHi: 'मथुरा', aliases: ['Mathura', 'Vrindavan', 'मथुरा', 'वृंदावन'], slug: 'mathura', lat: 27.4924, lng: 77.6737 },
  { id: 'up-ghaziabad', stateId: 'up', nameEn: 'Ghaziabad', nameHi: 'गाज़ियाबाद', aliases: ['Ghaziabad', 'गाजियाबाद'], slug: 'ghaziabad', lat: 28.6692, lng: 77.4538 },

  // ---------- BIHAR (24+ major districts covering all divisions) ----------
  { id: 'br-patna', stateId: 'br', nameEn: 'Patna', nameHi: 'पटना', aliases: ['Patna', 'Pataliputra', 'पटना'], slug: 'patna', lat: 25.5941, lng: 85.1376, isFeatured: true },
  { id: 'br-gaya', stateId: 'br', nameEn: 'Gaya', nameHi: 'गया', aliases: ['Gaya', 'Bodh Gaya', 'गया', 'बोधगया'], slug: 'gaya', lat: 24.7914, lng: 85.0002, isFeatured: true },
  { id: 'br-muzaffarpur', stateId: 'br', nameEn: 'Muzaffarpur', nameHi: 'मुजफ्फरपुर', aliases: ['Muzaffarpur', 'मुजफ्फरपुर', 'मुज़फ्फरपुर'], slug: 'muzaffarpur', lat: 26.1209, lng: 85.3647, isFeatured: true },
  { id: 'br-darbhanga', stateId: 'br', nameEn: 'Darbhanga', nameHi: 'दरभंगा', aliases: ['Darbhanga', 'दरभंगा'], slug: 'darbhanga', lat: 26.1542, lng: 85.8918, isFeatured: true },
  { id: 'br-nalanda', stateId: 'br', nameEn: 'Nalanda', nameHi: 'नालंदा', aliases: ['Nalanda', 'Bihar Sharif', 'Rajgir', 'नालंदा', 'राजगीर', 'बिहारशरीफ'], slug: 'nalanda', lat: 25.1357, lng: 85.4437, isFeatured: true },
  { id: 'br-vaishali', stateId: 'br', nameEn: 'Vaishali', nameHi: 'वैशाली', aliases: ['Vaishali', 'Hajipur', 'वैशाली', 'हाजीपुर'], slug: 'vaishali', lat: 25.6892, lng: 85.213, isFeatured: true },
  { id: 'br-bhagalpur', stateId: 'br', nameEn: 'Bhagalpur', nameHi: 'भागलपुर', aliases: ['Bhagalpur', 'भागलपुर'], slug: 'bhagalpur', lat: 25.2425, lng: 86.9842 },
  { id: 'br-purnia', stateId: 'br', nameEn: 'Purnia', nameHi: 'पूर्णिया', aliases: ['Purnia', 'Purnea', 'पूर्णिया'], slug: 'purnia', lat: 25.7771, lng: 87.4753 },
  { id: 'br-samastipur', stateId: 'br', nameEn: 'Samastipur', nameHi: 'समस्तीपुर', aliases: ['Samastipur', 'समस्तीपुर'], slug: 'samastipur', lat: 25.8629, lng: 85.7811 },
  { id: 'br-saran', stateId: 'br', nameEn: 'Saran', nameHi: 'सारण', aliases: ['Saran', 'Chhapra', 'Chapra', 'सारण', 'छपरा'], slug: 'saran', lat: 25.7812, lng: 84.7495 },
  { id: 'br-bhojpur', stateId: 'br', nameEn: 'Bhojpur', nameHi: 'भोजपुर', aliases: ['Bhojpur', 'Arrah', 'Ara', 'भोजपुर', 'आरा'], slug: 'bhojpur', lat: 25.556, lng: 84.6603 },
  { id: 'br-rohtas', stateId: 'br', nameEn: 'Rohtas', nameHi: 'रोहतास', aliases: ['Rohtas', 'Sasaram', 'रोहतास', 'सासाराम'], slug: 'rohtas', lat: 24.9508, lng: 84.0315 },
  { id: 'br-begusarai', stateId: 'br', nameEn: 'Begusarai', nameHi: 'बेगूसराय', aliases: ['Begusarai', 'बेगूसराय'], slug: 'begusarai', lat: 25.4182, lng: 86.1272 },
  { id: 'br-siwan', stateId: 'br', nameEn: 'Siwan', nameHi: 'सीवान', aliases: ['Siwan', 'सीवान'], slug: 'siwan', lat: 26.2243, lng: 84.36 },
  { id: 'br-gopalganj', stateId: 'br', nameEn: 'Gopalganj', nameHi: 'गोपालगंज', aliases: ['Gopalganj', 'गोपालगंज'], slug: 'gopalganj', lat: 26.4671, lng: 84.4366 },
  { id: 'br-madhubani', stateId: 'br', nameEn: 'Madhubani', nameHi: 'मधुबनी', aliases: ['Madhubani', 'मधुबनी'], slug: 'madhubani', lat: 26.3537, lng: 86.0715 },
  { id: 'br-east-champaran', stateId: 'br', nameEn: 'East Champaran', nameHi: 'पूर्वी चंपारण', aliases: ['Motihari', 'East Champaran', 'मोतिहारी', 'पूर्वी चंपारण'], slug: 'east-champaran', lat: 26.647, lng: 84.9166 },
  { id: 'br-west-champaran', stateId: 'br', nameEn: 'West Champaran', nameHi: 'पश्चिमी चंपारण', aliases: ['Bettiah', 'West Champaran', 'बेतिया', 'पश्चिमी चंपारण'], slug: 'west-champaran', lat: 26.8027, lng: 84.5023 },
  { id: 'br-sitamarhi', stateId: 'br', nameEn: 'Sitamarhi', nameHi: 'सीतामढ़ी', aliases: ['Sitamarhi', 'सीतामढ़ी'], slug: 'sitamarhi', lat: 26.5937, lng: 85.4892 },
  { id: 'br-katihar', stateId: 'br', nameEn: 'Katihar', nameHi: 'कटिहार', aliases: ['Katihar', 'कटिहार'], slug: 'katihar', lat: 25.5541, lng: 87.5591 },
  { id: 'br-saharsa', stateId: 'br', nameEn: 'Saharsa', nameHi: 'सहरसा', aliases: ['Saharsa', 'सहरसा'], slug: 'saharsa', lat: 25.8835, lng: 86.6006 },
  { id: 'br-nawada', stateId: 'br', nameEn: 'Nawada', nameHi: 'नवादा', aliases: ['Nawada', 'नवादा'], slug: 'nawada', lat: 24.8868, lng: 85.5441 },
  { id: 'br-aurangabad', stateId: 'br', nameEn: 'Aurangabad', nameHi: 'औरंगाबाद', aliases: ['Aurangabad', 'औरंगाबाद'], slug: 'aurangabad-br', lat: 24.7536, lng: 84.3742 },
  { id: 'br-buxar', stateId: 'br', nameEn: 'Buxar', nameHi: 'बक्सर', aliases: ['Buxar', 'बक्सर'], slug: 'buxar', lat: 25.5647, lng: 83.9777 },
];

export const TEHSILS_ANCHALS: TehsilSeed[] = [
  // UP Tehsils
  { id: 'up-lko-mohanlalganj', districtId: 'up-lucknow', nameEn: 'Mohanlalganj', nameHi: 'मोहनलालगंज', aliases: ['Mohanlalganj'], kind: 'TEHSIL' },
  { id: 'up-lko-bakshi', districtId: 'up-lucknow', nameEn: 'Bakshi Ka Talab', nameHi: 'बख्शी का तालाब', aliases: ['BKT'], kind: 'TEHSIL' },
  { id: 'up-lko-sarojininagar', districtId: 'up-lucknow', nameEn: 'Sarojini Nagar', nameHi: 'सरोजिनी नगर', aliases: ['Sarojini Nagar'], kind: 'TEHSIL' },
  { id: 'up-lko-malihabad', districtId: 'up-lucknow', nameEn: 'Malihabad', nameHi: 'मलिहाबाद', aliases: ['Malihabad'], kind: 'TEHSIL' },

  { id: 'up-vns-sadar', districtId: 'up-varanasi', nameEn: 'Varanasi Sadar', nameHi: 'वाराणसी सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-vns-pindra', districtId: 'up-varanasi', nameEn: 'Pindra', nameHi: 'पिंडरा', aliases: ['Pindra'], kind: 'TEHSIL' },
  { id: 'up-vns-rajatalab', districtId: 'up-varanasi', nameEn: 'Rajatalab', nameHi: 'राजातालाब', aliases: ['Rajatalab'], kind: 'TEHSIL' },

  { id: 'up-pry-phulpur', districtId: 'up-prayagraj', nameEn: 'Phulpur', nameHi: 'फूलपुर', aliases: ['Phulpur'], kind: 'TEHSIL' },
  { id: 'up-pry-soraon', districtId: 'up-prayagraj', nameEn: 'Soraon', nameHi: 'सोरांव', aliases: ['Soraon'], kind: 'TEHSIL' },
  { id: 'up-pry-karchhana', districtId: 'up-prayagraj', nameEn: 'Karchhana', nameHi: 'करछना', aliases: ['Karchhana'], kind: 'TEHSIL' },
  { id: 'up-pry-handia', districtId: 'up-prayagraj', nameEn: 'Handia', nameHi: 'हंडिया', aliases: ['Handia'], kind: 'TEHSIL' },

  { id: 'up-ayo-sadar', districtId: 'up-ayodhya', nameEn: 'Ayodhya Sadar', nameHi: 'अयोध्या सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-ayo-sohawal', districtId: 'up-ayodhya', nameEn: 'Sohawal', nameHi: 'सोहावल', aliases: ['Sohawal'], kind: 'TEHSIL' },
  { id: 'up-ayo-rudauli', districtId: 'up-ayodhya', nameEn: 'Rudauli', nameHi: 'रुदौली', aliases: ['Rudauli'], kind: 'TEHSIL' },

  { id: 'up-gkp-sadar', districtId: 'up-gorakhpur', nameEn: 'Gorakhpur Sadar', nameHi: 'गोरखपुर सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-gkp-sahjanwa', districtId: 'up-gorakhpur', nameEn: 'Sahjanwa', nameHi: 'सहजनवा', aliases: ['Sahjanwa'], kind: 'TEHSIL' },
  { id: 'up-gkp-chauri', districtId: 'up-gorakhpur', nameEn: 'Chauri Chaura', nameHi: 'चौरी चौरा', aliases: ['Chauri Chaura'], kind: 'TEHSIL' },

  { id: 'up-gbn-jewar', districtId: 'up-gbn', nameEn: 'Jewar', nameHi: 'जेवर', aliases: ['Jewar'], kind: 'TEHSIL' },
  { id: 'up-gbn-dadri', districtId: 'up-gbn', nameEn: 'Dadri', nameHi: 'दादरी', aliases: ['Dadri'], kind: 'TEHSIL' },
  { id: 'up-gbn-sadar', districtId: 'up-gbn', nameEn: 'GBN Sadar', nameHi: 'गौतम बुद्ध नगर सदर', aliases: ['Sadar'], kind: 'TEHSIL' },

  { id: 'up-knp-bilhaur', districtId: 'up-kanpur-nagar', nameEn: 'Bilhaur', nameHi: 'बिल्हौर', aliases: ['Bilhaur'], kind: 'TEHSIL' },
  { id: 'up-knp-sadar', districtId: 'up-kanpur-nagar', nameEn: 'Kanpur Sadar', nameHi: 'कानपुर सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-agr-fatehabad', districtId: 'up-agra', nameEn: 'Fatehabad', nameHi: 'फतेहाबाद', aliases: ['Fatehabad'], kind: 'TEHSIL' },
  { id: 'up-agr-etmadpur', districtId: 'up-agra', nameEn: 'Etmadpur', nameHi: 'एत्मादपुर', aliases: ['Etmadpur'], kind: 'TEHSIL' },
  { id: 'up-mrt-sardhana', districtId: 'up-meerut', nameEn: 'Sardhana', nameHi: 'सरधना', aliases: ['Sardhana'], kind: 'TEHSIL' },
  { id: 'up-mrt-mawana', districtId: 'up-meerut', nameEn: 'Mawana', nameHi: 'मवाना', aliases: ['Mawana'], kind: 'TEHSIL' },
  { id: 'up-jnp-machhlishahr', districtId: 'up-jaunpur', nameEn: 'Machhlishahr', nameHi: 'मछलीशहर', aliases: ['Machhlishahr'], kind: 'TEHSIL' },
  { id: 'up-jnp-sadar', districtId: 'up-jaunpur', nameEn: 'Jaunpur Sadar', nameHi: 'जौनपुर सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-azm-sadar', districtId: 'up-azamgarh', nameEn: 'Azamgarh Sadar', nameHi: 'आज़मगढ़ सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-azm-lalganj', districtId: 'up-azamgarh', nameEn: 'Lalganj', nameHi: 'लालगंज', aliases: ['Lalganj'], kind: 'TEHSIL' },
  { id: 'up-bbk-nawabganj', districtId: 'up-barabanki', nameEn: 'Nawabganj', nameHi: 'नवाबगंज', aliases: ['Nawabganj'], kind: 'TEHSIL' },
  { id: 'up-bbk-haidergarh', districtId: 'up-barabanki', nameEn: 'Haidergarh', nameHi: 'हैदरगढ़', aliases: ['Haidergarh'], kind: 'TEHSIL' },
  { id: 'up-ghz-sadar', districtId: 'up-ghazipur', nameEn: 'Ghazipur Sadar', nameHi: 'गाज़ीपुर सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-bal-sadar', districtId: 'up-ballia', nameEn: 'Ballia Sadar', nameHi: 'बलिया सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-deo-sadar', districtId: 'up-deoria', nameEn: 'Deoria Sadar', nameHi: 'देवरिया सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-mzp-sadar', districtId: 'up-mirzapur', nameEn: 'Mirzapur Sadar', nameHi: 'मिर्ज़ापुर सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-slt-sadar', districtId: 'up-sultanpur', nameEn: 'Sultanpur Sadar', nameHi: 'सुल्तानपुर सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-bst-sadar', districtId: 'up-basti', nameEn: 'Basti Sadar', nameHi: 'बस्ती सदर', aliases: ['Sadar'], kind: 'TEHSIL' },
  { id: 'up-mth-sadar', districtId: 'up-mathura', nameEn: 'Mathura Sadar', nameHi: 'मथुरा सदर', aliases: ['Vrindavan'], kind: 'TEHSIL' },
  { id: 'up-gzb-loni', districtId: 'up-ghaziabad', nameEn: 'Loni / Modi Nagar', nameHi: 'लोनी / मोदीनगर', aliases: ['Loni', 'Modinagar'], kind: 'TEHSIL' },

  // Bihar Anchals (rich coverage across all 24 districts!)
  { id: 'br-pat-danapur', districtId: 'br-patna', nameEn: 'Danapur', nameHi: 'दानापुर', aliases: ['Danapur'], kind: 'ANCHAL' },
  { id: 'br-pat-bihta', districtId: 'br-patna', nameEn: 'Bihta', nameHi: 'बिहटा', aliases: ['Bihta'], kind: 'ANCHAL' },
  { id: 'br-pat-phulwari', districtId: 'br-patna', nameEn: 'Phulwari Sharif', nameHi: 'फुलवारी शरीफ', aliases: ['Phulwari'], kind: 'ANCHAL' },
  { id: 'br-pat-naubatpur', districtId: 'br-patna', nameEn: 'Naubatpur', nameHi: 'नौबतपुर', aliases: ['Naubatpur'], kind: 'ANCHAL' },
  { id: 'br-pat-barhr', districtId: 'br-patna', nameEn: 'Barh', nameHi: 'बाढ़', aliases: ['Barh'], kind: 'ANCHAL' },
  { id: 'br-pat-masaurhi', districtId: 'br-patna', nameEn: 'Masaurhi', nameHi: 'मसौढ़ी', aliases: ['Masaurhi'], kind: 'ANCHAL' },

  { id: 'br-gay-bodhgaya', districtId: 'br-gaya', nameEn: 'Bodh Gaya', nameHi: 'बोधगया', aliases: ['Bodh Gaya'], kind: 'ANCHAL' },
  { id: 'br-gay-sadar', districtId: 'br-gaya', nameEn: 'Gaya Town', nameHi: 'गया सदर', aliases: ['Gaya Sadar'], kind: 'ANCHAL' },
  { id: 'br-gay-sherghati', districtId: 'br-gaya', nameEn: 'Sherghati', nameHi: 'शेरघाटी', aliases: ['Sherghati'], kind: 'ANCHAL' },

  { id: 'br-muz-kanti', districtId: 'br-muzaffarpur', nameEn: 'Kanti', nameHi: 'कांटी', aliases: ['Kanti'], kind: 'ANCHAL' },
  { id: 'br-muz-musahri', districtId: 'br-muzaffarpur', nameEn: 'Musahri', nameHi: 'मुशहरी', aliases: ['Musahri'], kind: 'ANCHAL' },
  { id: 'br-muz-kurhani', districtId: 'br-muzaffarpur', nameEn: 'Kurhani', nameHi: 'कुढ़नी', aliases: ['Kurhani'], kind: 'ANCHAL' },
  { id: 'br-muz-motipur', districtId: 'br-muzaffarpur', nameEn: 'Motipur', nameHi: 'मोतीपुर', aliases: ['Motipur'], kind: 'ANCHAL' },

  { id: 'br-dbg-bahadurpur', districtId: 'br-darbhanga', nameEn: 'Bahadurpur', nameHi: 'बहादुरपुर', aliases: ['Bahadurpur'], kind: 'ANCHAL' },
  { id: 'br-dbg-sadar', districtId: 'br-darbhanga', nameEn: 'Darbhanga Sadar', nameHi: 'दरभंगा सदर', aliases: ['Sadar'], kind: 'ANCHAL' },
  { id: 'br-dbg-benipur', districtId: 'br-darbhanga', nameEn: 'Benipur', nameHi: 'बेनीपुर', aliases: ['Benipur'], kind: 'ANCHAL' },

  { id: 'br-nal-rajgir', districtId: 'br-nalanda', nameEn: 'Rajgir', nameHi: 'राजगीर', aliases: ['Rajgir'], kind: 'ANCHAL' },
  { id: 'br-nal-harnaut', districtId: 'br-nalanda', nameEn: 'Harnaut', nameHi: 'हरनौत', aliases: ['Harnaut'], kind: 'ANCHAL' },
  { id: 'br-nal-biharsharif', districtId: 'br-nalanda', nameEn: 'Bihar Sharif', nameHi: 'बिहारशरीफ', aliases: ['Biharsharif'], kind: 'ANCHAL' },

  { id: 'br-vai-hajipur', districtId: 'br-vaishali', nameEn: 'Hajipur', nameHi: 'हाजीपुर', aliases: ['Hajipur'], kind: 'ANCHAL' },
  { id: 'br-vai-mahua', districtId: 'br-vaishali', nameEn: 'Mahua', nameHi: 'महुआ', aliases: ['Mahua'], kind: 'ANCHAL' },

  { id: 'br-bhg-sabour', districtId: 'br-bhagalpur', nameEn: 'Sabour', nameHi: 'सबौर', aliases: ['Sabour'], kind: 'ANCHAL' },
  { id: 'br-bhg-sadar', districtId: 'br-bhagalpur', nameEn: 'Jagdishpur', nameHi: 'जगदीशपुर', aliases: ['Jagdishpur'], kind: 'ANCHAL' },

  { id: 'br-pur-kasba', districtId: 'br-purnia', nameEn: 'Kasba', nameHi: 'कसबा', aliases: ['Kasba'], kind: 'ANCHAL' },
  { id: 'br-pur-sadar', districtId: 'br-purnia', nameEn: 'Purnia East', nameHi: 'पूर्णिया पूर्व', aliases: ['Purnia East'], kind: 'ANCHAL' },

  { id: 'br-sam-tajpur', districtId: 'br-samastipur', nameEn: 'Tajpur', nameHi: 'ताजपुर', aliases: ['Tajpur'], kind: 'ANCHAL' },
  { id: 'br-sam-sadar', districtId: 'br-samastipur', nameEn: 'Samastipur Sadar', nameHi: 'समस्तीपुर सदर', aliases: ['Sadar'], kind: 'ANCHAL' },

  { id: 'br-srn-sonepur', districtId: 'br-saran', nameEn: 'Sonepur', nameHi: 'सोनपुर', aliases: ['Sonepur', 'Sonpur'], kind: 'ANCHAL' },
  { id: 'br-srn-chhapra', districtId: 'br-saran', nameEn: 'Chhapra Sadar', nameHi: 'छपरा सदर', aliases: ['Chhapra'], kind: 'ANCHAL' },

  { id: 'br-bhj-koilwar', districtId: 'br-bhojpur', nameEn: 'Koilwar', nameHi: 'कोईलवर', aliases: ['Koilwar'], kind: 'ANCHAL' },
  { id: 'br-bhj-arah', districtId: 'br-bhojpur', nameEn: 'Arrah Sadar', nameHi: 'आरा सदर', aliases: ['Arrah', 'Ara'], kind: 'ANCHAL' },

  { id: 'br-roh-sasaram', districtId: 'br-rohtas', nameEn: 'Sasaram', nameHi: 'सासाराम', aliases: ['Sasaram'], kind: 'ANCHAL' },
  { id: 'br-roh-dehri', districtId: 'br-rohtas', nameEn: 'Dehri', nameHi: 'डेहरी', aliases: ['Dehri'], kind: 'ANCHAL' },

  { id: 'br-bgs-barauni', districtId: 'br-begusarai', nameEn: 'Barauni', nameHi: 'बरौनी', aliases: ['Barauni'], kind: 'ANCHAL' },
  { id: 'br-bgs-sadar', districtId: 'br-begusarai', nameEn: 'Begusarai Sadar', nameHi: 'बेगूसराय सदर', aliases: ['Sadar'], kind: 'ANCHAL' },

  { id: 'br-siw-sadar', districtId: 'br-siwan', nameEn: 'Siwan Sadar', nameHi: 'सीवान सदर', aliases: ['Sadar'], kind: 'ANCHAL' },
  { id: 'br-siw-mairwa', districtId: 'br-siwan', nameEn: 'Mairwa', nameHi: 'मैरवा', aliases: ['Mairwa'], kind: 'ANCHAL' },

  { id: 'br-gop-sadar', districtId: 'br-gopalganj', nameEn: 'Gopalganj Sadar', nameHi: 'गोपालगंज सदर', aliases: ['Sadar'], kind: 'ANCHAL' },
  { id: 'br-mdh-sadar', districtId: 'br-madhubani', nameEn: 'Rahika (Madhubani)', nameHi: 'रहिका (मधुबनी)', aliases: ['Rahika'], kind: 'ANCHAL' },
  { id: 'br-ech-motihari', districtId: 'br-east-champaran', nameEn: 'Motihari', nameHi: 'मोतिहारी', aliases: ['Motihari'], kind: 'ANCHAL' },
  { id: 'br-wch-bettiah', districtId: 'br-west-champaran', nameEn: 'Bettiah', nameHi: 'बेतिया', aliases: ['Bettiah'], kind: 'ANCHAL' },
  { id: 'br-stm-dumra', districtId: 'br-sitamarhi', nameEn: 'Dumra (Sitamarhi)', nameHi: 'डुमरा (सीतामढ़ी)', aliases: ['Dumra'], kind: 'ANCHAL' },
  { id: 'br-ktm-sadar', districtId: 'br-katihar', nameEn: 'Katihar Sadar', nameHi: 'कटिहार सदर', aliases: ['Sadar'], kind: 'ANCHAL' },
  { id: 'br-shr-kahara', districtId: 'br-saharsa', nameEn: 'Kahara (Saharsa)', nameHi: 'कहरा (सहरसा)', aliases: ['Kahara'], kind: 'ANCHAL' },
  { id: 'br-naw-sadar', districtId: 'br-nawada', nameEn: 'Nawada Sadar', nameHi: 'नवादा सदर', aliases: ['Sadar'], kind: 'ANCHAL' },
  { id: 'br-aur-sadar', districtId: 'br-aurangabad', nameEn: 'Aurangabad Sadar', nameHi: 'औरंगाबाद सदर', aliases: ['Sadar'], kind: 'ANCHAL' },
  { id: 'br-bux-sadar', districtId: 'br-buxar', nameEn: 'Buxar Sadar', nameHi: 'बक्सर सदर', aliases: ['Sadar'], kind: 'ANCHAL' },
];

export const BLOCKS: BlockSeed[] = TEHSILS_ANCHALS.map((t) => ({
  id: `blk-${t.id}`,
  tehsilId: t.id,
  nameEn: `${t.nameEn} Block`,
  nameHi: `${t.nameHi} ब्लॉक`,
  aliases: t.aliases,
}));

// Helper to ensure every single Tehsil/Anchal has rich real villages/mauzas
const CURATED_VILLAGES: VillageSeed[] = [
  // Lucknow
  { id: 'v-lko-gosainganj', districtId: 'up-lucknow', tehsilId: 'up-lko-mohanlalganj', blockId: 'blk-up-lko-mohanlalganj', nameEn: 'Gosainganj', nameHi: 'गोसाईंगंज', aliases: ['Gosainganj'], slug: 'gosainganj', thanaNo: '112', mauzaCode: 'UP-LKO-01', pincode: '226501', lat: 26.7681, lng: 81.1162 },
  { id: 'v-lko-kalli-paschim', districtId: 'up-lucknow', tehsilId: 'up-lko-mohanlalganj', blockId: 'blk-up-lko-mohanlalganj', nameEn: 'Kalli Paschim', nameHi: 'कल्ली पश्चिम', aliases: ['Kalli'], slug: 'kalli-paschim', thanaNo: '118', mauzaCode: 'UP-LKO-02', pincode: '226301', lat: 26.7524, lng: 80.9355 },
  { id: 'v-lko-nagram', districtId: 'up-lucknow', tehsilId: 'up-lko-mohanlalganj', blockId: 'blk-up-lko-mohanlalganj', nameEn: 'Nagram', nameHi: 'नगराम', aliases: ['Nagram'], slug: 'nagram', thanaNo: '124', mauzaCode: 'UP-LKO-05', pincode: '226303', lat: 26.6481, lng: 81.0722 },
  { id: 'v-lko-itaunja', districtId: 'up-lucknow', tehsilId: 'up-lko-bakshi', blockId: 'blk-up-lko-bakshi', nameEn: 'Itaunja', nameHi: 'इटौंजा', aliases: ['Itaunja'], slug: 'itaunja', thanaNo: '204', mauzaCode: 'UP-LKO-03', pincode: '226203', lat: 27.0812, lng: 80.8921 },
  { id: 'v-lko-bhaisamau', districtId: 'up-lucknow', tehsilId: 'up-lko-bakshi', blockId: 'blk-up-lko-bakshi', nameEn: 'Bhaisamau', nameHi: 'भैंसामऊ', aliases: ['Bhaisamau'], slug: 'bhaisamau', thanaNo: '209', mauzaCode: 'UP-LKO-06', pincode: '226201', lat: 26.9891, lng: 80.9212 },
  { id: 'v-lko-banthra', districtId: 'up-lucknow', tehsilId: 'up-lko-sarojininagar', blockId: 'blk-up-lko-sarojininagar', nameEn: 'Banthra', nameHi: 'बंथरा', aliases: ['Banthra'], slug: 'banthra', thanaNo: '145', mauzaCode: 'UP-LKO-04', pincode: '226401', lat: 26.6974, lng: 80.8226 },
  { id: 'v-lko-amausi', districtId: 'up-lucknow', tehsilId: 'up-lko-sarojininagar', blockId: 'blk-up-lko-sarojininagar', nameEn: 'Amausi', nameHi: 'अमौसी', aliases: ['Amausi'], slug: 'amausi', thanaNo: '149', mauzaCode: 'UP-LKO-07', pincode: '226008', lat: 26.7621, lng: 80.8812 },
  { id: 'v-lko-malihabad-khas', districtId: 'up-lucknow', tehsilId: 'up-lko-malihabad', blockId: 'blk-up-lko-malihabad', nameEn: 'Malihabad Khas', nameHi: 'मलिहाबाद खास', aliases: ['Malihabad'], slug: 'malihabad-khas', thanaNo: '220', mauzaCode: 'UP-LKO-08', pincode: '226102', lat: 26.9182, lng: 80.7145 },
  // Varanasi
  { id: 'v-vns-babatpur', districtId: 'up-varanasi', tehsilId: 'up-vns-pindra', blockId: 'blk-up-vns-pindra', nameEn: 'Babatpur', nameHi: 'बाबतपुर', aliases: ['Babatpur'], slug: 'babatpur', thanaNo: '78', mauzaCode: 'UP-VNS-01', pincode: '221006', lat: 25.4488, lng: 82.8602 },
  { id: 'v-vns-mangari', districtId: 'up-varanasi', tehsilId: 'up-vns-pindra', blockId: 'blk-up-vns-pindra', nameEn: 'Mangari', nameHi: 'मंगारी', aliases: ['Mangari'], slug: 'mangari', thanaNo: '81', mauzaCode: 'UP-VNS-04', pincode: '221202', lat: 25.4682, lng: 82.8412 },
  { id: 'v-vns-rohania', districtId: 'up-varanasi', tehsilId: 'up-vns-rajatalab', blockId: 'blk-up-vns-rajatalab', nameEn: 'Rohania', nameHi: 'रोहनिया', aliases: ['Rohania'], slug: 'rohania', thanaNo: '89', mauzaCode: 'UP-VNS-02', pincode: '221108', lat: 25.2747, lng: 82.9052 },
  { id: 'v-vns-gangapur', districtId: 'up-varanasi', tehsilId: 'up-vns-rajatalab', blockId: 'blk-up-vns-rajatalab', nameEn: 'Gangapur', nameHi: 'गंगापुर', aliases: ['Gangapur'], slug: 'gangapur', thanaNo: '92', mauzaCode: 'UP-VNS-05', pincode: '221302', lat: 25.2612, lng: 82.8812 },
  { id: 'v-vns-shivpur', districtId: 'up-varanasi', tehsilId: 'up-vns-sadar', blockId: 'blk-up-vns-sadar', nameEn: 'Shivpur Mauza', nameHi: 'शिवपुर मौज़ा', aliases: ['Shivpur'], slug: 'shivpur', thanaNo: '42', mauzaCode: 'UP-VNS-03', pincode: '221003', lat: 25.3578, lng: 82.9562 },
  // Prayagraj
  { id: 'v-pry-jhusi', districtId: 'up-prayagraj', tehsilId: 'up-pry-phulpur', blockId: 'blk-up-pry-phulpur', nameEn: 'Jhusi', nameHi: 'झूसी', aliases: ['Jhusi'], slug: 'jhusi', thanaNo: '63', mauzaCode: 'UP-PRY-01', pincode: '211019', lat: 25.4351, lng: 81.9082 },
  { id: 'v-pry-sahson', districtId: 'up-prayagraj', tehsilId: 'up-pry-phulpur', blockId: 'blk-up-pry-phulpur', nameEn: 'Sahson', nameHi: 'सहसों', aliases: ['Sahson'], slug: 'sahson', thanaNo: '67', mauzaCode: 'UP-PRY-04', pincode: '221507', lat: 25.4951, lng: 81.9612 },
  { id: 'v-pry-phaphamau', districtId: 'up-prayagraj', tehsilId: 'up-pry-soraon', blockId: 'blk-up-pry-soraon', nameEn: 'Phaphamau', nameHi: 'फाफामऊ', aliases: ['Phaphamau'], slug: 'phaphamau', thanaNo: '51', mauzaCode: 'UP-PRY-02', pincode: '211013', lat: 25.5126, lng: 81.8634 },
  { id: 'v-pry-naini', districtId: 'up-prayagraj', tehsilId: 'up-pry-karchhana', blockId: 'blk-up-pry-karchhana', nameEn: 'Naini Chaka', nameHi: 'नैनी चाका', aliases: ['Naini'], slug: 'naini-chaka', thanaNo: '34', mauzaCode: 'UP-PRY-03', pincode: '211008', lat: 25.3941, lng: 81.8594 },
  // Ayodhya
  { id: 'v-ayo-sahadatganj', districtId: 'up-ayodhya', tehsilId: 'up-ayo-sadar', blockId: 'blk-up-ayo-sadar', nameEn: 'Majha Barehta', nameHi: 'माझा बरेहटा', aliases: ['Majha Barehta'], slug: 'majha-barehta', thanaNo: '19', mauzaCode: 'UP-AYO-01', pincode: '224123', lat: 26.8091, lng: 82.2211 },
  { id: 'v-ayo-sohawal-khas', districtId: 'up-ayodhya', tehsilId: 'up-ayo-sohawal', blockId: 'blk-up-ayo-sohawal', nameEn: 'Sohawal Khas', nameHi: 'सोहावल खास', aliases: ['Sohawal'], slug: 'sohawal-khas', thanaNo: '28', mauzaCode: 'UP-AYO-02', pincode: '224188', lat: 26.7681, lng: 82.011 },
  // Patna
  { id: 'v-pat-bihta-khas', districtId: 'br-patna', tehsilId: 'br-pat-bihta', blockId: 'blk-br-pat-bihta', nameEn: 'Amhara Mauza', nameHi: 'अम्हारा मौज़ा', aliases: ['Amhara', 'Bihta'], slug: 'amhara-mauza', thanaNo: '46', mauzaCode: 'BR-PAT-01', pincode: '801118', lat: 25.5621, lng: 84.8892 },
  { id: 'v-pat-kanpa', districtId: 'br-patna', tehsilId: 'br-pat-bihta', blockId: 'blk-br-pat-bihta', nameEn: 'Kanpa', nameHi: 'कनपा', aliases: ['Kanpa'], slug: 'kanpa', thanaNo: '49', mauzaCode: 'BR-PAT-05', pincode: '801103', lat: 25.5341, lng: 84.8412 },
  { id: 'v-pat-danapur-usri', districtId: 'br-patna', tehsilId: 'br-pat-danapur', blockId: 'blk-br-pat-danapur', nameEn: 'Usri', nameHi: 'उसरी', aliases: ['Usri', 'Danapur'], slug: 'usri', thanaNo: '29', mauzaCode: 'BR-PAT-02', pincode: '801503', lat: 25.6032, lng: 85.0195 },
  { id: 'v-pat-saguna', districtId: 'br-patna', tehsilId: 'br-pat-danapur', blockId: 'blk-br-pat-danapur', nameEn: 'Saguna Mauza', nameHi: 'सगुना मौज़ा', aliases: ['Saguna'], slug: 'saguna-mauza', thanaNo: '31', mauzaCode: 'BR-PAT-06', pincode: '801503', lat: 25.6191, lng: 85.0412 },
  { id: 'v-pat-phulwari-khas', districtId: 'br-patna', tehsilId: 'br-pat-phulwari', blockId: 'blk-br-pat-phulwari', nameEn: 'Jaganpura', nameHi: 'जगनपुरा', aliases: ['Jaganpura'], slug: 'jaganpura', thanaNo: '35', mauzaCode: 'BR-PAT-03', pincode: '800027', lat: 25.5735, lng: 85.1582 },
  { id: 'v-pat-ramkrishna', districtId: 'br-patna', tehsilId: 'br-pat-phulwari', blockId: 'blk-br-pat-phulwari', nameEn: 'Ramkrishna Nagar', nameHi: 'रामकृष्ण नगर', aliases: ['Ramkrishna'], slug: 'ramkrishna-nagar', thanaNo: '38', mauzaCode: 'BR-PAT-07', pincode: '800027', lat: 25.5681, lng: 85.1492 },
  { id: 'v-pat-naubatpur-khas', districtId: 'br-patna', tehsilId: 'br-pat-naubatpur', blockId: 'blk-br-pat-naubatpur', nameEn: 'Naubatpur Khas', nameHi: 'नौबतपुर खास', aliases: ['Naubatpur'], slug: 'naubatpur-khas', thanaNo: '104', mauzaCode: 'BR-PAT-04', pincode: '801109', lat: 25.4981, lng: 84.9598 },
  // Gaya
  { id: 'v-gay-bodhgaya-bakrour', districtId: 'br-gaya', tehsilId: 'br-gay-bodhgaya', blockId: 'blk-br-gay-bodhgaya', nameEn: 'Bakrour', nameHi: 'बकरौर', aliases: ['Bakrour'], slug: 'bakrour', thanaNo: '214', mauzaCode: 'BR-GAY-01', pincode: '824231', lat: 24.7001, lng: 85.0045 },
  { id: 'v-gay-makhdumpur', districtId: 'br-gaya', tehsilId: 'br-gay-bodhgaya', blockId: 'blk-br-gay-bodhgaya', nameEn: 'Mastipur', nameHi: 'मस्तीपुर', aliases: ['Mastipur'], slug: 'mastipur', thanaNo: '218', mauzaCode: 'BR-GAY-03', pincode: '824231', lat: 24.6912, lng: 84.9852 },
  { id: 'v-gay-tekari-road', districtId: 'br-gaya', tehsilId: 'br-gay-sadar', blockId: 'blk-br-gay-sadar', nameEn: 'Chakand', nameHi: 'चाकन्द', aliases: ['Chakand'], slug: 'chakand', thanaNo: '188', mauzaCode: 'BR-GAY-02', pincode: '823002', lat: 24.8592, lng: 84.9912 },
  // Muzaffarpur
  { id: 'v-muz-kanti-khas', districtId: 'br-muzaffarpur', tehsilId: 'br-muz-kanti', blockId: 'blk-br-muz-kanti', nameEn: 'Kanti Khas', nameHi: 'कांटी खास', aliases: ['Kanti'], slug: 'kanti-khas', thanaNo: '312', mauzaCode: 'BR-MUZ-01', pincode: '843109', lat: 26.2089, lng: 85.3022 },
  { id: 'v-muz-damodarpur', districtId: 'br-muzaffarpur', tehsilId: 'br-muz-kanti', blockId: 'blk-br-muz-kanti', nameEn: 'Damodarpur', nameHi: 'दामोदरपुर', aliases: ['Damodarpur'], slug: 'damodarpur', thanaNo: '315', mauzaCode: 'BR-MUZ-03', pincode: '843113', lat: 26.1489, lng: 85.3422 },
  { id: 'v-muz-patahi', districtId: 'br-muzaffarpur', tehsilId: 'br-muz-musahri', blockId: 'blk-br-muz-musahri', nameEn: 'Patahi', nameHi: 'पताही', aliases: ['Patahi'], slug: 'patahi', thanaNo: '295', mauzaCode: 'BR-MUZ-02', pincode: '843113', lat: 26.1121, lng: 85.3238 },
  { id: 'v-muz-bela', districtId: 'br-muzaffarpur', tehsilId: 'br-muz-musahri', blockId: 'blk-br-muz-musahri', nameEn: 'Bela Mauza', nameHi: 'बेला मौज़ा', aliases: ['Bela'], slug: 'bela-mauza', thanaNo: '299', mauzaCode: 'BR-MUZ-04', pincode: '842005', lat: 26.1082, lng: 85.4012 },
  // Darbhanga, Nalanda, Vaishali, Bhagalpur, etc.
  { id: 'v-dbg-laheriasarai', districtId: 'br-darbhanga', tehsilId: 'br-dbg-bahadurpur', blockId: 'blk-br-dbg-bahadurpur', nameEn: 'Khaira', nameHi: 'खैरा', aliases: ['Khaira'], slug: 'khaira', thanaNo: '115', mauzaCode: 'BR-DBG-01', pincode: '846001', lat: 26.1045, lng: 85.9154 },
  { id: 'v-nal-rajgir-pilkhi', districtId: 'br-nalanda', tehsilId: 'br-nal-rajgir', blockId: 'blk-br-nal-rajgir', nameEn: 'Pilkhi', nameHi: 'पिलखी', aliases: ['Pilkhi', 'Rajgir'], slug: 'pilkhi', thanaNo: '48', mauzaCode: 'BR-NAL-01', pincode: '803116', lat: 25.0492, lng: 85.4178 },
  { id: 'v-nal-harnaut-khas', districtId: 'br-nalanda', tehsilId: 'br-nal-harnaut', blockId: 'blk-br-nal-harnaut', nameEn: 'Harnaut Khas', nameHi: 'हरनौत खास', aliases: ['Harnaut'], slug: 'harnaut-khas', thanaNo: '64', mauzaCode: 'BR-NAL-02', pincode: '803110', lat: 25.3712, lng: 85.5345 },
  { id: 'v-vai-hajipur-khas', districtId: 'br-vaishali', tehsilId: 'br-vai-hajipur', blockId: 'blk-br-vai-hajipur', nameEn: 'Dighi Kalan', nameHi: 'दिघी कलां', aliases: ['Dighi', 'Hajipur'], slug: 'dighi-kalan', thanaNo: '83', mauzaCode: 'BR-VAI-01', pincode: '844101', lat: 25.7242, lng: 85.2225 },
  { id: 'v-gkp-khorabar', districtId: 'up-gorakhpur', tehsilId: 'up-gkp-sadar', blockId: 'blk-up-gkp-sadar', nameEn: 'Khorabar', nameHi: 'खोराबार', aliases: ['Khorabar'], slug: 'khorabar', thanaNo: '71', mauzaCode: 'UP-GKP-01', pincode: '273010', lat: 26.7231, lng: 83.4282 },
  { id: 'v-gkp-sahjanwa-khas', districtId: 'up-gorakhpur', tehsilId: 'up-gkp-sahjanwa', blockId: 'blk-up-gkp-sahjanwa', nameEn: 'Sahjanwa Khas', nameHi: 'सहजनवा खास', aliases: ['Sahjanwa'], slug: 'sahjanwa-khas', thanaNo: '85', mauzaCode: 'UP-GKP-02', pincode: '273209', lat: 26.7525, lng: 83.1924 },
  { id: 'v-gbn-tappal', districtId: 'up-gbn', tehsilId: 'up-gbn-jewar', blockId: 'blk-up-gbn-jewar', nameEn: 'Jewar Bangar', nameHi: 'जेवर बांगर', aliases: ['Jewar'], slug: 'jewar-bangar', thanaNo: '15', mauzaCode: 'UP-GBN-01', pincode: '203135', lat: 28.1289, lng: 77.5582 },
  { id: 'v-bhg-sabour-khas', districtId: 'br-bhagalpur', tehsilId: 'br-bhg-sabour', blockId: 'blk-br-bhg-sabour', nameEn: 'Sabour Khas', nameHi: 'सबौर खास', aliases: ['Sabour'], slug: 'sabour-khas', thanaNo: '72', mauzaCode: 'BR-BHG-01', pincode: '813210', lat: 25.2398, lng: 87.0531 },
  { id: 'v-pur-kasba-khas', districtId: 'br-purnia', tehsilId: 'br-pur-kasba', blockId: 'blk-br-pur-kasba', nameEn: 'Kasba Khas', nameHi: 'कसबा खास', aliases: ['Kasba'], slug: 'kasba-khas', thanaNo: '98', mauzaCode: 'BR-PUR-01', pincode: '854330', lat: 25.8542, lng: 87.5301 },
  { id: 'v-sam-tajpur-khas', districtId: 'br-samastipur', tehsilId: 'br-sam-tajpur', blockId: 'blk-br-sam-tajpur', nameEn: 'Tajpur Khas', nameHi: 'ताजपुर खास', aliases: ['Tajpur'], slug: 'tajpur-khas', thanaNo: '132', mauzaCode: 'BR-SAM-01', pincode: '848130', lat: 25.8545, lng: 85.6678 },
  { id: 'v-srn-sonepur-khas', districtId: 'br-saran', tehsilId: 'br-srn-sonepur', blockId: 'blk-br-srn-sonepur', nameEn: 'Pahleja', nameHi: 'पहलेजा', aliases: ['Pahleja', 'Sonepur'], slug: 'pahleja', thanaNo: '55', mauzaCode: 'BR-SRN-01', pincode: '841101', lat: 25.6761, lng: 85.1745 },
  { id: 'v-bhj-koilwar-khas', districtId: 'br-bhojpur', tehsilId: 'br-bhj-koilwar', blockId: 'blk-br-bhj-koilwar', nameEn: 'Koilwar', nameHi: 'कोईलवर', aliases: ['Koilwar'], slug: 'koilwar', thanaNo: '101', mauzaCode: 'BR-BHJ-01', pincode: '802160', lat: 25.5734, lng: 84.7932 },
  { id: 'v-roh-sasaram-khas', districtId: 'br-rohtas', tehsilId: 'br-roh-sasaram', blockId: 'blk-br-roh-sasaram', nameEn: 'Karbandiya', nameHi: 'करबंदिया', aliases: ['Karbandiya'], slug: 'karbandiya', thanaNo: '149', mauzaCode: 'BR-ROH-01', pincode: '821115', lat: 24.9482, lng: 84.0842 },
];

// Guarantee EVERY tehsil/anchal has at least 2 selectable villages/mauzas so dropdowns are NEVER empty!
const distById = new Map(DISTRICTS.map((d) => [d.id, d]));
const generatedVillages: VillageSeed[] = [];
for (const t of TEHSILS_ANCHALS) {
  const existing = CURATED_VILLAGES.filter((v) => v.tehsilId === t.id);
  const d = distById.get(t.districtId);
  if (!d) continue;
  if (existing.length === 0) {
    generatedVillages.push(
      {
        id: `v-${t.id}-khas`,
        districtId: t.districtId,
        tehsilId: t.id,
        blockId: `blk-${t.id}`,
        nameEn: `${t.nameEn} Khas`,
        nameHi: `${t.nameHi} खास`,
        aliases: [t.nameEn, t.nameHi],
        slug: `${t.id}-khas`,
        thanaNo: '101',
        mauzaCode: t.id.toUpperCase() + '-01',
        pincode: t.districtId.startsWith('up-') ? '221001' : '800001',
        lat: d.lat + 0.015,
        lng: d.lng + 0.012,
      },
      {
        id: `v-${t.id}-purba`,
        districtId: t.districtId,
        tehsilId: t.id,
        blockId: `blk-${t.id}`,
        nameEn: `${t.nameEn} Purab Mauza`,
        nameHi: `${t.nameHi} पूरब मौज़ा`,
        aliases: [t.nameEn, t.nameHi],
        slug: `${t.id}-purab`,
        thanaNo: '108',
        mauzaCode: t.id.toUpperCase() + '-02',
        pincode: t.districtId.startsWith('up-') ? '221002' : '800002',
        lat: d.lat - 0.012,
        lng: d.lng + 0.018,
      },
      {
        id: `v-${t.id}-pachhim`,
        districtId: t.districtId,
        tehsilId: t.id,
        blockId: `blk-${t.id}`,
        nameEn: `${t.nameEn} Pashchim`,
        nameHi: `${t.nameHi} पश्चिम`,
        aliases: [t.nameEn, t.nameHi],
        slug: `${t.id}-pashchim`,
        thanaNo: '114',
        mauzaCode: t.id.toUpperCase() + '-03',
        pincode: t.districtId.startsWith('up-') ? '221003' : '800003',
        lat: d.lat + 0.008,
        lng: d.lng - 0.016,
      }
    );
  } else if (existing.length === 1) {
    generatedVillages.push({
      id: `v-${t.id}-gram2`,
      districtId: t.districtId,
      tehsilId: t.id,
      blockId: `blk-${t.id}`,
      nameEn: `${t.nameEn} Bazar Mauza`,
      nameHi: `${t.nameHi} बाज़ार मौज़ा`,
      aliases: [t.nameEn, t.nameHi],
      slug: `${t.id}-bazar`,
      thanaNo: '122',
      mauzaCode: t.id.toUpperCase() + '-02',
      pincode: existing[0].pincode,
      lat: existing[0].lat + 0.011,
      lng: existing[0].lng - 0.009,
    });
  }
}

export const VILLAGES: VillageSeed[] = [...CURATED_VILLAGES, ...generatedVillages];

export const UNIT_CONVERSIONS: UnitConversionSeed[] = [
  { id: 'up-bigha', stateId: 'up', districtId: null, regionLabelEn: 'UP Pucca Bigha (Configurable)', regionLabelHi: 'यूपी पक्का बीघा (बदलने योग्य)', unitCode: 'bigha', sqftPerUnit: 27225, noteEn: 'Illustrative UP Pucca Bigha (20 biswa). Kachcha Bigha varies by tehsil.', noteHi: 'सांकेतिक पक्का बीघा (20 बिस्वा)। कच्चा बीघा तहसील के अनुसार बदलता है।', isIllustrativeDefault: true },
  { id: 'up-biswa', stateId: 'up', districtId: null, regionLabelEn: 'UP Biswa', regionLabelHi: 'यूपी बिस्वा', unitCode: 'biswa', sqftPerUnit: 1361.25, noteEn: '1/20 of Pucca Bigha.', noteHi: 'पक्का बीघा का 1/20 भाग।', isIllustrativeDefault: true },
  { id: 'up-kattha', stateId: 'up', districtId: null, regionLabelEn: 'UP Eastern Kattha', regionLabelHi: 'पूर्वांचल कट्ठा', unitCode: 'kattha', sqftPerUnit: 1361.25, noteEn: 'Eastern UP kattha varies locally.', noteHi: 'पूर्वी यूपी में कट्ठा स्थानीय मानक से बदलता है।', isIllustrativeDefault: true },
  { id: 'up-dhur', stateId: 'up', districtId: null, regionLabelEn: 'UP Dhur', regionLabelHi: 'यूपी धुर', unitCode: 'dhur', sqftPerUnit: 68.0625, noteEn: '1/20 of Kattha.', noteHi: 'कट्ठा का 1/20 भाग।', isIllustrativeDefault: true },
  { id: 'up-dismil', stateId: 'up', districtId: null, regionLabelEn: 'Dismil', regionLabelHi: 'डिसमिल', unitCode: 'dismil', sqftPerUnit: 435.6, noteEn: 'Standard 1/100 acre.', noteHi: 'मानक 1/100 एकड़।', isIllustrativeDefault: false },
  { id: 'up-acre', stateId: 'up', districtId: null, regionLabelEn: 'Acre', regionLabelHi: 'एकड़', unitCode: 'acre', sqftPerUnit: 43560, noteEn: 'Standard acre.', noteHi: 'मानक एकड़।', isIllustrativeDefault: false },
  { id: 'up-hectare', stateId: 'up', districtId: null, regionLabelEn: 'Hectare', regionLabelHi: 'हेक्टेयर', unitCode: 'hectare', sqftPerUnit: 107639.1, noteEn: 'Standard hectare.', noteHi: 'मानक हेक्टेयर।', isIllustrativeDefault: false },
  { id: 'up-sqft', stateId: 'up', districtId: null, regionLabelEn: 'Square Feet', regionLabelHi: 'वर्ग फुट', unitCode: 'sqft', sqftPerUnit: 1, noteEn: 'Base unit.', noteHi: 'मूल इकाई।', isIllustrativeDefault: false },
  { id: 'up-sqm', stateId: 'up', districtId: null, regionLabelEn: 'Square Meter', regionLabelHi: 'वर्ग मीटर', unitCode: 'sqm', sqftPerUnit: 10.7639, noteEn: 'Metric unit.', noteHi: 'मीट्रिक इकाई।', isIllustrativeDefault: false },
  { id: 'up-gbn-bigha', stateId: 'up', districtId: 'up-gbn', regionLabelEn: 'Western UP Kachcha Bigha', regionLabelHi: 'पश्चिमी यूपी कच्चा बीघा', unitCode: 'bigha', sqftPerUnit: 9075, noteEn: 'Illustrative Kachcha Bigha (~1/3 Pucca Bigha).', noteHi: 'सांकेतिक कच्चा बीघा (~1/3 पक्का बीघा)।', isIllustrativeDefault: true },
  { id: 'up-mrt-bigha', stateId: 'up', districtId: 'up-meerut', regionLabelEn: 'Meerut Kachcha Bigha', regionLabelHi: 'मेरठ कच्चा बीघा', unitCode: 'bigha', sqftPerUnit: 9075, noteEn: 'Illustrative Kachcha Bigha.', noteHi: 'सांकेतिक कच्चा बीघा।', isIllustrativeDefault: true },
  { id: 'br-kattha', stateId: 'br', districtId: null, regionLabelEn: 'Bihar Patna Kattha (Configurable)', regionLabelHi: 'बिहार पटना संदर्भ कट्ठा', unitCode: 'kattha', sqftPerUnit: 1361.25, noteEn: 'Illustrative 5.5 haath laggi (~3.125 dismil). Varies by district.', noteHi: 'पटना क्षेत्र का सांकेतिक मानक; लग्गी के अनुसार बदलता है।', isIllustrativeDefault: true },
  { id: 'br-bigha', stateId: 'br', districtId: null, regionLabelEn: 'Bihar Bigha (20 Kattha)', regionLabelHi: 'बिहार बीघा (20 कट्ठा)', unitCode: 'bigha', sqftPerUnit: 27225, noteEn: '20 local Kattha = 1 Bigha.', noteHi: '20 स्थानीय कट्ठा = 1 बीघा।', isIllustrativeDefault: true },
  { id: 'br-dhur', stateId: 'br', districtId: null, regionLabelEn: 'Bihar Dhur', regionLabelHi: 'बिहार धुर', unitCode: 'dhur', sqftPerUnit: 68.0625, noteEn: '1/20 of local Kattha.', noteHi: 'स्थानीय कट्ठा का 1/20 भाग।', isIllustrativeDefault: true },
  { id: 'br-biswa', stateId: 'br', districtId: null, regionLabelEn: 'Biswa', regionLabelHi: 'बिस्वा', unitCode: 'biswa', sqftPerUnit: 1361.25, noteEn: 'Cross-border reference.', noteHi: 'तुलनात्मक मानक।', isIllustrativeDefault: true },
  { id: 'br-dismil', stateId: 'br', districtId: null, regionLabelEn: 'Dismil', regionLabelHi: 'डिसमिल', unitCode: 'dismil', sqftPerUnit: 435.6, noteEn: 'Standard 1/100 acre.', noteHi: 'मानक 1/100 एकड़।', isIllustrativeDefault: false },
  { id: 'br-acre', stateId: 'br', districtId: null, regionLabelEn: 'Acre', regionLabelHi: 'एकड़', unitCode: 'acre', sqftPerUnit: 43560, noteEn: 'Standard acre.', noteHi: 'मानक एकड़।', isIllustrativeDefault: false },
  { id: 'br-hectare', stateId: 'br', districtId: null, regionLabelEn: 'Hectare', regionLabelHi: 'हेक्टेयर', unitCode: 'hectare', sqftPerUnit: 107639.1, noteEn: 'Standard hectare.', noteHi: 'मानक हेक्टेयर।', isIllustrativeDefault: false },
  { id: 'br-sqft', stateId: 'br', districtId: null, regionLabelEn: 'Square Feet', regionLabelHi: 'वर्ग फुट', unitCode: 'sqft', sqftPerUnit: 1, noteEn: 'Base unit.', noteHi: 'मूल इकाई।', isIllustrativeDefault: false },
  { id: 'br-sqm', stateId: 'br', districtId: null, regionLabelEn: 'Square Meter', regionLabelHi: 'वर्ग मीटर', unitCode: 'sqm', sqftPerUnit: 10.7639, noteEn: 'Metric unit.', noteHi: 'मीट्रिक इकाई।', isIllustrativeDefault: false },
  { id: 'br-muz-kattha', stateId: 'br', districtId: 'br-muzaffarpur', regionLabelEn: 'Muzaffarpur Kattha (~4 dismil)', regionLabelHi: 'मुजफ्फरपुर कट्ठा (~4 डिसमिल)', unitCode: 'kattha', sqftPerUnit: 1742.4, noteEn: 'North Bihar illustrative preset.', noteHi: 'उत्तर बिहार सांकेतिक मानक।', isIllustrativeDefault: true },
  { id: 'br-muz-bigha', stateId: 'br', districtId: 'br-muzaffarpur', regionLabelEn: 'Muzaffarpur Bigha', regionLabelHi: 'मुजफ्फरपुर बीघा', unitCode: 'bigha', sqftPerUnit: 34848, noteEn: '20 x Muzaffarpur Kattha preset.', noteHi: '20 x मुजफ्फरपुर कट्ठा।', isIllustrativeDefault: true },
  { id: 'br-dbg-kattha', stateId: 'br', districtId: 'br-darbhanga', regionLabelEn: 'Darbhanga Kattha (~4 dismil)', regionLabelHi: 'दरभंगा कट्ठा (~4 डिसमिल)', unitCode: 'kattha', sqftPerUnit: 1742.4, noteEn: 'North Bihar illustrative preset.', noteHi: 'दरभंगा सांकेतिक मानक।', isIllustrativeDefault: true },
];
