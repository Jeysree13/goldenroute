export type Language = 'en' | 'ta' | 'hi';

export type Answer = 'yes' | 'no' | 'unknown';

export type ThemePreference = 'system' | 'light' | 'dark';

export type TextSize = 'normal' | 'large' | 'xlarge';

export type UserRole = 'bystander' | 'responder' | 'hospital';

export type ReportStatus =
  | 'sent'
  | 'accepted'
  | 'en_route'
  | 'arrived'
  | 'hospital_ready'
  | 'hospital_declined';

export type SeverityLevel = 'critical' | 'urgent' | 'standard';

export type InjuryCue =
  | 'unconscious'
  | 'heavy_bleeding'
  | 'not_breathing'
  | 'multiple_victims';

export interface ReportLocation {
  lat: number;
  lng: number;
  landmark: string;
}

export interface ReportReporter {
  userId?: string;
  mobile?: string;
}

/**
 * Core shared Report object passed between Bystander, Responder, and Hospital roles.
 * Matches the backend-ready schema so localStorage can later be replaced by an API.
 */
export interface Report {
  id: string;
  createdAt: string;
  language: Language;
  location: ReportLocation;
  victimCount: number;
  conscious: Answer;
  heavyBleeding: Answer;
  breathing: Answer;
  injuryCues: InjuryCue[];
  photoUrl?: string;
  reporter: ReportReporter;
  recommendedHospitalId: string;
  status: ReportStatus;
  /** Optional flags for prototype clarity and offline queueing */
  sentVia?: 'app' | 'sms' | 'queued';
  hospitalResponseNote?: string;
}

export interface HospitalCapabilities {
  traumaSurgery: boolean;
  neurosurgery: boolean;
  bloodBank: boolean;
  ct: boolean;
  icu: boolean;
}

export type CapabilityKey = keyof HospitalCapabilities;

export interface Hospital {
  id: string;
  name: string;
  lat: number;
  lng: number;
  open24x7: boolean;
  capabilities: HospitalCapabilities;
  verified: boolean;
  phone?: string;
  town?: string;
}

export interface RankedHospital {
  hospital: Hospital;
  distanceKm: number;
  driveMinutes: number;
  missingCapabilities: CapabilityKey[];
  isSuitable: boolean;
}

export interface RoutingResult {
  requiredCapabilities: CapabilityKey[];
  nearestHospital: RankedHospital;
  recommendedHospital: RankedHospital;
  /** True when the nearest hospital can already satisfy all required capabilities */
  nearestIsSuitable: boolean;
  allHospitals: RankedHospital[];
}

export interface User {
  id: string;
  name: string;
  mobile: string;
  language: Language;
  role: UserRole;
  organizationName?: string;
  verified: boolean;
  emergencyContact?: string;
}

export interface AppSettings {
  language: Language;
  hasChosenLanguage: boolean;
  theme: ThemePreference;
  textSize: TextSize;
  /** Prototype helper allowing testers to simulate weak/offline rural network */
  simulateOffline: boolean;
}

export interface FirstAidStepDef {
  id: string;
  icon: 'shield' | 'phone' | 'droplet' | 'wind' | 'heart' | 'user' | 'clock';
  /** If defined, step is shown only when condition matches current report answers */
  onlyWhen?: 'heavyBleeding' | 'notBreathing' | 'unconscious';
}

export type ScreenId =
  | 'language_select'
  | 'home'
  | 'questions'
  | 'first_aid'
  | 'location_photo'
  | 'report_summary'
  | 'hospital_result'
  | 'confirmation'
  | 'history'
  | 'settings'
  | 'auth'
  | 'responder_home'
  | 'responder_detail'
  | 'hospital_home';
