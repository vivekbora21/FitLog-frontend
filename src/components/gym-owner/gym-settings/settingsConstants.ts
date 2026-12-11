import { FacilityGroup } from '@/lib/types';
import { OpeningHoursPayloadDay } from './openingHours';

export const BUSINESS_TYPES = [
  'Fitness Gym',
  'CrossFit Box',
  'Yoga Studio',
  'Martial Arts Studio',
  'Personal Training Studio',
  'Multi-Sport Facility',
];

export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates'];

export const STATES_BY_COUNTRY: Record<string, string[]> = {
  // All 28 states + 8 union territories.
  India: [
    'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
    'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
    'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim',
    'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  ],
  // All 50 states + the District of Columbia.
  'United States': [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
    'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
    'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
    'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey',
    'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah',
    'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
  ],
  // The UK isn't federal, so there's no "state" layer below these 4 constituent countries.
  'United Kingdom': ['England', 'Northern Ireland', 'Scotland', 'Wales'],
  // All 10 provinces + 3 territories.
  Canada: [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador',
    'Northwest Territories', 'Nova Scotia', 'Nunavut', 'Ontario', 'Prince Edward Island',
    'Quebec', 'Saskatchewan', 'Yukon',
  ],
  // All 6 states + 2 mainland territories.
  Australia: [
    'Australian Capital Territory', 'New South Wales', 'Northern Territory', 'Queensland',
    'South Australia', 'Tasmania', 'Victoria', 'Western Australia',
  ],
  // All 7 emirates.
  'United Arab Emirates': ['Abu Dhabi', 'Ajman', 'Dubai', 'Fujairah', 'Ras Al Khaimah', 'Sharjah', 'Umm Al Quwain'],
};

// Rough, non-authoritative postal code shapes just to catch obvious typos — not a real validation service.
export const POSTAL_CODE_PATTERNS: Record<string, RegExp> = {
  India: /^\d{6}$/,
  'United States': /^\d{5}(-\d{4})?$/,
  'United Kingdom': /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/,
  Canada: /^[A-Za-z]\d[A-Za-z]\s*\d[A-Za-z]\d$/,
  Australia: /^\d{4}$/,
  'United Arab Emirates': /^.{0,10}$/,
};

export function isValidWebsiteUrl(value: string): boolean {
  try {
    const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const url = new URL(withScheme);
    return !!url.hostname && url.hostname.includes('.');
  } catch {
    return false;
  }
}

export function isValidPhone(value: string): boolean {
  return /^[+\d][\d\s()-]{6,}$/.test(value.trim());
}

export function isValidPostalCode(country: string, value: string): boolean {
  const pattern = POSTAL_CODE_PATTERNS[country] || /^.{3,10}$/;
  return pattern.test(value.trim());
}

// Mirrors gyms/views.py DEFAULT_HOURS_BY_DAY — used only to seed a brand-new
// gym's hours right after creation; every read after that comes from the API,
// which backfills the same defaults for any day that's still missing.
export function defaultOpeningHoursPayload(): OpeningHoursPayloadDay[] {
  return [
    { day: 'MON', is_open: true, open_time: '06:00', close_time: '22:00' },
    { day: 'TUE', is_open: true, open_time: '06:00', close_time: '22:00' },
    { day: 'WED', is_open: true, open_time: '06:00', close_time: '22:00' },
    { day: 'THU', is_open: true, open_time: '06:00', close_time: '22:00' },
    { day: 'FRI', is_open: true, open_time: '06:00', close_time: '22:00' },
    { day: 'SAT', is_open: true, open_time: '06:00', close_time: '22:00' },
    { day: 'SUN', is_open: true, open_time: '06:00', close_time: '18:00' },
  ];
}

export function defaultFacilityGroups(): FacilityGroup[] {
  return [
    {
      category: 'Equipment',
      items: [
        { id: 'strength', label: 'Strength Equipment', selected: true },
        { id: 'cardio', label: 'Cardio Equipment', selected: true },
        { id: 'free-weights', label: 'Free Weights', selected: true },
        { id: 'functional', label: 'Functional Training', selected: false },
      ],
    },
    {
      category: 'Services',
      items: [
        { id: 'personal-training', label: 'Personal Training', selected: true },
        { id: 'group-classes', label: 'Group Classes', selected: false },
      ],
    },
    {
      category: 'Amenities',
      items: [
        { id: 'locker-rooms', label: 'Locker Rooms', selected: true },
        { id: 'showers', label: 'Showers', selected: true },
        { id: 'parking', label: 'Parking', selected: false },
      ],
    },
  ];
}
