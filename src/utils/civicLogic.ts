export type AssistanceStatus =
  | 'received'
  | 'under_review'
  | 'forwarded'
  | 'in_progress'
  | 'resolved';

export type AssistanceCategory =
  | 'water'
  | 'roads'
  | 'drainage'
  | 'streetlights'
  | 'garbage'
  | 'sanitation'
  | 'schemes'
  | 'other';

export interface CitizenAccount {
  id: string;
  citizenServiceId: string; // e.g., DS-JS-000128
  fullName: string;
  mobile: string;
  language: 'hi' | 'mr' | 'en';
  consentGiven: boolean;
  consentTimestamp: string;
  verified: boolean;
  createdAt: string;
  isDemoRecord: boolean;
}

export interface AssistanceRequest {
  id: string;
  reference: string;
  citizenId: string;
  citizenName: string;
  category: AssistanceCategory;
  locality: string;
  description: string;
  status: AssistanceStatus;
  publicResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentSlot {
  id: string;
  citizenId: string;
  citizenName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  purpose: string;
  token: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
}

export function formatCitizenServiceId(sequenceNumber: number): string {
  const padded = String(Math.max(1, Math.floor(sequenceNumber))).padStart(6, '0');
  return `DS-JS-${padded}`;
}

export function maskMobileNumber(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 4) return '******';
  return `${'*'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export function validateMobileNumber(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(digits);
}

export function validateCitizenRegistration(params: {
  fullName: string;
  mobile: string;
  consent: boolean;
}): string | null {
  if (!params.fullName || params.fullName.trim().length < 2) {
    return 'कृपया अपना पूरा नाम दर्ज करें।';
  }
  if (!validateMobileNumber(params.mobile)) {
    return 'कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।';
  }
  if (!params.consent) {
    return 'पंजीकरण के लिए गोपनीयता और सहमति स्वीकार करना आवश्यक है।';
  }
  return null;
}

export function countBookedSlots(
  appointments: AppointmentSlot[],
  date: string,
  timeSlot: string
): number {
  return appointments.filter(
    (a) => a.date === date && a.timeSlot === timeSlot && a.status === 'confirmed'
  ).length;
}

export function canBookSlot(
  appointments: AppointmentSlot[],
  date: string,
  timeSlot: string,
  maxCapacityPerSlot: number = 4
): boolean {
  return countBookedSlots(appointments, date, timeSlot) < maxCapacityPerSlot;
}

export function sanitizePublicUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
