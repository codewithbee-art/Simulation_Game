// Doctor roster & custom image configuration.
// To use a custom portrait, drop the image at the path in `customImage`.
// If the file is missing, the renderer automatically falls back to the built-in SVG avatar.

export const DOCTORS = [
  {
    id: 'bishnu',
    name: 'Dr. Bishnu Acharya',
    lockedName: true,
    defaultSpecialty: 'ALL',
    tagline: 'Consultant Physician · Founder of the Clinic',
    gender: 'male',
    ageGroup: 'senior',
    avatarSeed: 'doctor_bishnu',
    customImage: 'assets/dr-bishnu.svg',
    palette: { skin: '#c98e67', skinShade: '#b07650', hair: '#2f2a28', coat: '#ffffff', shirt: '#0f766e', accent: '#0d9488', bg: '#ccfbf1' }
  },
  {
    id: 'young_female',
    name: 'Dr. Anjali Sharma',
    lockedName: false,
    defaultSpecialty: 'Pediatrics',
    tagline: 'Resident Physician · Quick thinker, gentle bedside manner',
    gender: 'female',
    ageGroup: 'young',
    avatarSeed: 'doctor_young_female',
    customImage: null,
    palette: { skin: '#e0a983', skinShade: '#c98f68', hair: '#2b1c17', coat: '#ffffff', shirt: '#be185d', accent: '#db2777', bg: '#fce7f3' }
  },
  {
    id: 'senior_female',
    name: 'Dr. Kamala Devi',
    lockedName: false,
    defaultSpecialty: 'Cardiology',
    tagline: 'Senior Consultant · Decades of diagnostic wisdom',
    gender: 'female',
    ageGroup: 'senior',
    avatarSeed: 'doctor_senior_female',
    customImage: null,
    palette: { skin: '#d6a07a', skinShade: '#bd8660', hair: '#9ca3af', coat: '#ffffff', shirt: '#7c3aed', accent: '#7c3aed', bg: '#ede9fe' }
  },
  {
    id: 'young_male',
    name: 'Dr. Arjun Mehta',
    lockedName: false,
    defaultSpecialty: 'Infectious Disease',
    tagline: 'Resident Physician · Energetic and evidence-driven',
    gender: 'male',
    ageGroup: 'young',
    avatarSeed: 'doctor_young_male',
    customImage: null,
    palette: { skin: '#b97d56', skinShade: '#9f6642', hair: '#1f1712', coat: '#ffffff', shirt: '#1d4ed8', accent: '#2563eb', bg: '#dbeafe' }
  },
  {
    id: 'senior_male',
    name: 'Dr. Prakash Shrestha',
    lockedName: false,
    defaultSpecialty: 'Gastroenterology',
    tagline: 'Senior Consultant · Calm in every crisis',
    gender: 'male',
    ageGroup: 'senior',
    avatarSeed: 'doctor_senior_male',
    customImage: null,
    palette: { skin: '#c78f68', skinShade: '#ad7752', hair: '#6b7280', coat: '#ffffff', shirt: '#0f766e', accent: '#0d9488', bg: '#d1fae5' }
  }
];

export const AVATAR_FALLBACK = 'assets/dr-bishnu.svg';
