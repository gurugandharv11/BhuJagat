import type { DistrictItem, StateItem, TehsilItem, VillageItem } from '../types';

/**
 * Built-in resilient geographic dataset fallback for UP & Bihar.
 * Used automatically ONLY if the live backend API is unreachable,
 * so State -> District -> Tehsil/Anchal -> Village/Mauza dropdowns ALWAYS work.
 */
export const FALLBACK_STATES: StateItem[] = [
  { id: 'up', code: 'UP', nameEn: 'Uttar Pradesh', nameHi: 'उत्तर प्रदेश', adminUnitLabelEn: 'Tehsil', adminUnitLabelHi: 'तहसील', officialPortalUrl: 'https://upbhulekh.gov.in/', mapPortalUrl: 'https://upbhunaksha.gov.in/', lat: 26.8467, lng: 80.9462 },
  { id: 'br', code: 'BR', nameEn: 'Bihar', nameHi: 'बिहार', adminUnitLabelEn: 'Anchal', adminUnitLabelHi: 'अंचल', officialPortalUrl: 'https://biharbhumi.bihar.gov.in/', mapPortalUrl: 'https://bhuabhilekh.bihar.gov.in/', lat: 25.5941, lng: 85.1376 },
];

export const FALLBACK_DISTRICTS: DistrictItem[] = [
  { id: 'up-lucknow', stateId: 'up', nameEn: 'Lucknow', nameHi: 'लखनऊ', slug: 'lucknow', lat: 26.8467, lng: 80.9462, isFeatured: true, activeCount: 1 },
  { id: 'up-varanasi', stateId: 'up', nameEn: 'Varanasi', nameHi: 'वाराणसी', slug: 'varanasi', lat: 25.3176, lng: 82.9739, isFeatured: true, activeCount: 1 },
  { id: 'up-prayagraj', stateId: 'up', nameEn: 'Prayagraj', nameHi: 'प्रयागराज', slug: 'prayagraj', lat: 25.4358, lng: 81.8463, isFeatured: true, activeCount: 1 },
  { id: 'up-ayodhya', stateId: 'up', nameEn: 'Ayodhya', nameHi: 'अयोध्या', slug: 'ayodhya', lat: 26.7922, lng: 82.1998, isFeatured: true, activeCount: 1 },
  { id: 'up-gorakhpur', stateId: 'up', nameEn: 'Gorakhpur', nameHi: 'गोरखपुर', slug: 'gorakhpur', lat: 26.7606, lng: 83.3732, isFeatured: true, activeCount: 1 },
  { id: 'up-gbn', stateId: 'up', nameEn: 'Gautam Buddha Nagar', nameHi: 'गौतम बुद्ध नगर', slug: 'gautam-buddha-nagar', lat: 28.5355, lng: 77.391, isFeatured: true, activeCount: 1 },
  { id: 'br-patna', stateId: 'br', nameEn: 'Patna', nameHi: 'पटना', slug: 'patna', lat: 25.5941, lng: 85.1376, isFeatured: true, activeCount: 1 },
  { id: 'br-gaya', stateId: 'br', nameEn: 'Gaya', nameHi: 'गया', slug: 'gaya', lat: 24.7914, lng: 85.0002, isFeatured: true, activeCount: 1 },
  { id: 'br-muzaffarpur', stateId: 'br', nameEn: 'Muzaffarpur', nameHi: 'मुजफ्फरपुर', slug: 'muzaffarpur', lat: 26.1209, lng: 85.3647, isFeatured: true, activeCount: 1 },
  { id: 'br-darbhanga', stateId: 'br', nameEn: 'Darbhanga', nameHi: 'दरभंगा', slug: 'darbhanga', lat: 26.1542, lng: 85.8918, isFeatured: true, activeCount: 1 },
  { id: 'br-nalanda', stateId: 'br', nameEn: 'Nalanda', nameHi: 'नालंदा', slug: 'nalanda', lat: 25.1357, lng: 85.4437, isFeatured: true, activeCount: 1 },
  { id: 'br-vaishali', stateId: 'br', nameEn: 'Vaishali', nameHi: 'वैशाली', slug: 'vaishali', lat: 25.6892, lng: 85.213, isFeatured: true, activeCount: 1 },
];

export const FALLBACK_TEHSILS: TehsilItem[] = [
  { id: 'up-lko-mohanlalganj', districtId: 'up-lucknow', nameEn: 'Mohanlalganj', nameHi: 'मोहनलालगंज', kind: 'TEHSIL' },
  { id: 'up-lko-bakshi', districtId: 'up-lucknow', nameEn: 'Bakshi Ka Talab', nameHi: 'बख्शी का तालाब', kind: 'TEHSIL' },
  { id: 'up-vns-pindra', districtId: 'up-varanasi', nameEn: 'Pindra', nameHi: 'पिंडरा', kind: 'TEHSIL' },
  { id: 'up-vns-sadar', districtId: 'up-varanasi', nameEn: 'Varanasi Sadar', nameHi: 'वाराणसी सदर', kind: 'TEHSIL' },
  { id: 'up-pry-phulpur', districtId: 'up-prayagraj', nameEn: 'Phulpur', nameHi: 'फूलपुर', kind: 'TEHSIL' },
  { id: 'up-ayo-sadar', districtId: 'up-ayodhya', nameEn: 'Ayodhya Sadar', nameHi: 'अयोध्या सदर', kind: 'TEHSIL' },
  { id: 'up-gkp-sadar', districtId: 'up-gorakhpur', nameEn: 'Gorakhpur Sadar', nameHi: 'गोरखपुर सदर', kind: 'TEHSIL' },
  { id: 'up-gbn-jewar', districtId: 'up-gbn', nameEn: 'Jewar', nameHi: 'जेवर', kind: 'TEHSIL' },
  { id: 'br-pat-bihta', districtId: 'br-patna', nameEn: 'Bihta', nameHi: 'बिहटा', kind: 'ANCHAL' },
  { id: 'br-pat-danapur', districtId: 'br-patna', nameEn: 'Danapur', nameHi: 'दानापुर', kind: 'ANCHAL' },
  { id: 'br-pat-phulwari', districtId: 'br-patna', nameEn: 'Phulwari Sharif', nameHi: 'फुलवारी शरीफ', kind: 'ANCHAL' },
  { id: 'br-gay-bodhgaya', districtId: 'br-gaya', nameEn: 'Bodh Gaya', nameHi: 'बोधगया', kind: 'ANCHAL' },
  { id: 'br-muz-kanti', districtId: 'br-muzaffarpur', nameEn: 'Kanti', nameHi: 'कांटी', kind: 'ANCHAL' },
  { id: 'br-dbg-bahadurpur', districtId: 'br-darbhanga', nameEn: 'Bahadurpur', nameHi: 'बहादुरपुर', kind: 'ANCHAL' },
  { id: 'br-nal-rajgir', districtId: 'br-nalanda', nameEn: 'Rajgir', nameHi: 'राजगीर', kind: 'ANCHAL' },
  { id: 'br-vai-hajipur', districtId: 'br-vaishali', nameEn: 'Hajipur', nameHi: 'हाजीपुर', kind: 'ANCHAL' },
];

export const FALLBACK_VILLAGES: VillageItem[] = [
  { id: 'v-lko-gosainganj', districtId: 'up-lucknow', tehsilId: 'up-lko-mohanlalganj', nameEn: 'Gosainganj', nameHi: 'गोसाईंगंज', slug: 'gosainganj', thanaNo: '112', mauzaCode: 'UP-LKO-01', pincode: '226501', lat: 26.7681, lng: 81.1162 },
  { id: 'v-lko-kalli-paschim', districtId: 'up-lucknow', tehsilId: 'up-lko-mohanlalganj', nameEn: 'Kalli Paschim', nameHi: 'कल्ली पश्चिम', slug: 'kalli-paschim', thanaNo: '118', mauzaCode: 'UP-LKO-02', pincode: '226301', lat: 26.7524, lng: 80.9355 },
  { id: 'v-pat-bihta-khas', districtId: 'br-patna', tehsilId: 'br-pat-bihta', nameEn: 'Amhara Mauza', nameHi: 'अम्हारा मौज़ा', slug: 'amhara-mauza', thanaNo: '46', mauzaCode: 'BR-PAT-01', pincode: '801118', lat: 25.5621, lng: 84.8892 },
  { id: 'v-pat-danapur-usri', districtId: 'br-patna', tehsilId: 'br-pat-danapur', nameEn: 'Usri', nameHi: 'उसरी', slug: 'usri', thanaNo: '29', mauzaCode: 'BR-PAT-02', pincode: '801503', lat: 25.6032, lng: 85.0195 },
  { id: 'v-muz-kanti-khas', districtId: 'br-muzaffarpur', tehsilId: 'br-muz-kanti', nameEn: 'Kanti Khas', nameHi: 'कांटी खास', slug: 'kanti-khas', thanaNo: '312', mauzaCode: 'BR-MUZ-01', pincode: '843109', lat: 26.2089, lng: 85.3022 },
  { id: 'v-gay-bodhgaya-bakrour', districtId: 'br-gaya', tehsilId: 'br-gay-bodhgaya', nameEn: 'Bakrour', nameHi: 'बकरौर', slug: 'bakrour', thanaNo: '214', mauzaCode: 'BR-GAY-01', pincode: '824231', lat: 24.7001, lng: 85.0045 },
];
