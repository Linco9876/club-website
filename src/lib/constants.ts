// Australian flying club specific constants

export const TIMEZONE = 'Australia/Melbourne';

export const DATE_FORMAT = 'dd/MM/yyyy';
export const DATETIME_FORMAT = 'dd/MM/yyyy HH:mm';
export const TIME_FORMAT = 'HH:mm';

export const CURRENCY = 'AUD';
export const CURRENCY_SYMBOL = '$';

export const USER_ROLES = {
  ADMIN: 'admin',
  CFI: 'cfi',
  INSTRUCTOR: 'instructor',
  STUDENT: 'student',
  DISPATCHER: 'dispatcher',
  MEMBER: 'member',
  MAINTENANCE: 'maintenance'
} as const;

export const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.CFI]: 'Chief Flying Instructor',
  [USER_ROLES.INSTRUCTOR]: 'Flying Instructor',
  [USER_ROLES.STUDENT]: 'Student Pilot',
  [USER_ROLES.DISPATCHER]: 'Flight Dispatcher',
  [USER_ROLES.MEMBER]: 'Club Member',
  [USER_ROLES.MAINTENANCE]: 'Maintenance Staff'
};

export const BOOKING_STATUS = {
  CONFIRMED: 'confirmed',
  TENTATIVE: 'tentative',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  NO_SHOW: 'no_show'
} as const;

export const AIRCRAFT_STATUS = {
  SERVICEABLE: 'serviceable',
  UNSERVICEABLE: 'unserviceable',
  MAINTENANCE: 'maintenance',
  GROUNDED: 'grounded'
} as const;

export const ENDORSEMENT_TYPES = [
  'Passenger Carrying',
  'Cross Country',
  'Radio Operator',
  'Controlled Airspace',
  'Variable Pitch Propeller',
  'Retractable Undercarriage',
  'Tailwheel',
  'Formation Flying',
  'Aerobatic',
  'Night VFR',
  'Low Level',
  'Instrument Rating'
];

export const SYLLABUS_STAGES = [
  { number: 1, name: 'Effects of Controls', minDualHours: 2 },
  { number: 2, name: 'Straight and Level', minDualHours: 3 },
  { number: 3, name: 'Turning', minDualHours: 2 },
  { number: 4, name: 'Circuit Training', minDualHours: 5 },
  { number: 5, name: 'First Solo', minDualHours: 10, minSoloHours: 1 },
  { number: 6, name: 'Advanced Handling', minDualHours: 3, minSoloHours: 2 },
  { number: 7, name: 'Navigation', minDualHours: 5, minSoloHours: 3 },
  { number: 8, name: 'Instrument Flying', minDualHours: 3 },
  { number: 9, name: 'Night Flying', minDualHours: 2, minSoloHours: 1 },
  { number: 10, name: 'Flight Test', minDualHours: 3, minSoloHours: 5 }
];

export const FLIGHT_EXERCISES = [
  'Familiarisation',
  'Effects of Controls',
  'Taxiing',
  'Straight and Level',
  'Climbing',
  'Descending',
  'Level Turns',
  'Climbing Turns',
  'Descending Turns',
  'Normal Circuit',
  'Short Field Circuit',
  'Soft Field Circuit',
  'Glide Approach',
  'Flapless Approach',
  'Go Around',
  'Stalling',
  'Steep Turns',
  'Forced Landing',
  'Precautionary Landing',
  'Map Reading',
  'Dead Reckoning',
  'Radio Navigation',
  'Diversions',
  'Instrument Scanning',
  'Unusual Attitudes',
  'Limited Panel',
  'Night Circuits',
  'Night Navigation'
];

export const AUSTRALIAN_AIRPORTS = [
  { code: 'YMEN', name: 'Essendon', city: 'Melbourne' },
  { code: 'YMMB', name: 'Moorabbin', city: 'Melbourne' },
  { code: 'YMEL', name: 'Melbourne', city: 'Melbourne' },
  { code: 'YBAF', name: 'Archerfield', city: 'Brisbane' },
  { code: 'YBBN', name: 'Brisbane', city: 'Brisbane' },
  { code: 'YSSY', name: 'Sydney Kingsford Smith', city: 'Sydney' },
  { code: 'YSBK', name: 'Bankstown', city: 'Sydney' },
  { code: 'YSCB', name: 'Canberra', city: 'Canberra' },
  { code: 'YPAD', name: 'Adelaide', city: 'Adelaide' },
  { code: 'YPPH', name: 'Perth', city: 'Perth' },
  { code: 'YMHB', name: 'Hobart', city: 'Hobart' },
  { code: 'YMDG', name: 'Mudgee', city: 'Mudgee' },
  { code: 'YWOL', name: 'Wollongong', city: 'Wollongong' }
];