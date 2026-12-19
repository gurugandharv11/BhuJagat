export type Lang = 'hi' | 'hinglish' | 'en';

export type UserRole = 'USER' | 'SELLER' | 'AGENT' | 'VERIFIER' | 'ADMIN';

export interface User {
  id: string;
  phone: string;
  name: string;
  email?: string;
  role: UserRole;
  kycStatus: string;
  preferredLang: Lang;
  isPhoneVerified?: boolean;
  consentDataSharing?: boolean;
}

export interface StateItem {
  id: 'up' | 'br';
  code: string;
  nameEn: string;
  nameHi: string;
  adminUnitLabelEn: string;
  adminUnitLabelHi: string;
  officialPortalUrl: string;
  mapPortalUrl: string;
  lat: number;
  lng: number;
}

export interface DistrictItem {
  id: string;
  stateId: 'up' | 'br';
  nameEn: string;
  nameHi: string;
  slug: string;
  lat: number;
  lng: number;
  isFeatured: boolean;
  activeCount: number;
}

export interface TehsilItem {
  id: string;
  districtId: string;
  nameEn: string;
  nameHi: string;
  kind: 'TEHSIL' | 'ANCHAL';
}

export interface VillageItem {
  id: string;
  districtId: string;
  tehsilId: string;
  nameEn: string;
  nameHi: string;
  slug: string;
  thanaNo: string;
  mauzaCode: string;
  pincode: string;
  lat: number;
  lng: number;
}

export interface UnitRule {
  id: string;
  unitCode: string;
  sqftPerUnit: number;
  regionLabelEn: string;
  regionLabelHi: string;
  noteEn: string;
  noteHi: string;
  districtSpecific: boolean;
  isIllustrativeDefault: boolean;
}

export interface NearbyFacility {
  type: string;
  labelEn: string;
  labelHi: string;
  distance: string;
}

export interface Property {
  id: string;
  code: string;
  sellerId: string;
  sellerName: string;
  sellerType: 'OWNER' | 'AGENT';
  sellerPhoneMasked: string;
  sellerPhone?: string;
  whatsappNumber?: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  landType: 'AGRICULTURAL' | 'RESIDENTIAL' | 'COMMERCIAL' | 'PLOT' | 'ORCHARD' | 'INDUSTRIAL';
  stateId: 'up' | 'br';
  stateNameEn: string;
  stateNameHi: string;
  districtId: string;
  districtNameEn: string;
  districtNameHi: string;
  districtSlug: string;
  tehsilId: string;
  tehsilNameEn: string;
  tehsilNameHi: string;
  villageId: string;
  villageNameEn: string;
  villageNameHi: string;
  villageSlug: string;
  landmark?: string;
  lat: number | null;
  lng: number | null;
  boundarySource: string;
  areaValue: number;
  areaUnit: string;
  areaSqftApprox: number;
  priceInr: number;
  pricePerSqftApprox: number;
  isNegotiable: boolean;
  roadWidthFt: number | null;
  facing?: string;
  hasBoundaryWall: boolean;
  hasWater: boolean;
  hasElectricity: boolean;
  khasraNumber?: string;
  khataNumber?: string;
  hasKhasraProvided: boolean;
  ownershipDeclared: boolean;
  status: string;
  verificationLevel: 'SELF_DECLARED' | 'DOCUMENTS_UPLOADED' | 'REVIEW_IN_PROGRESS' | 'LEGAL_REVIEW_COMPLETED';
  moderationNote?: string;
  isSampleData: boolean;
  isFeatured: boolean;
  photos: string[];
  videoUrl?: string;
  nearbyFacilities: NearbyFacility[];
  viewsCount: number;
  createdAt: string;
}

export interface OfficialPortalCard {
  id: string;
  stateId: 'up' | 'br';
  nameEn: string;
  nameHi: string;
  purposeEn: string;
  purposeHi: string;
  url: string;
  apiConnected: boolean;
  integrationMode: 'OFFICIAL_API' | 'GUIDED_REDIRECT';
  statusNoteEn: string;
  statusNoteHi: string;
  stepsEn: string[];
  stepsHi: string[];
}
