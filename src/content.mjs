// Company details and page copy. Edit here, then run: node build.mjs

export const site = {
  // Public address of the site. Change this when you connect your own domain:
  // it is used for canonical links, the sitemap and social previews.
  url: 'https://attari-traders.github.io/Company-Website/',
  name: 'Attari Traders',
  tagline: 'Orthopedic and surgical solutions',
  phone: '+92 300 4477354',
  whatsapp: '923004477354',
  email: 'info.attaritraders@gmail.com',
  founded: '2007',
  city: 'Lahore',
  region: 'Punjab',
  country: 'Pakistan',
  countryCode: 'PK',
  ownerName: 'Muhammad Shahzad',
  ownerRole: 'Owner and Founder',
  // The first paragraph is also shown on the home page.
  ownerMessage: [
    'I founded Attari Traders in 2007 to make it simpler for hospitals, distributors and medical professionals to find reliable orthopedic and surgical products.',
    'In our field the details matter. A plate, a screw or a nail has to be the right size, side and material, so we confirm these with you before you order and quote for exactly what you need.',
    'We value long-term partnerships, built on quality, transparency, competitive pricing and professional service. If you are looking for a product, send us your list. We will be glad to help.',
  ],
  // Social links. While a link is empty its icon is shown but cannot be clicked.
  linkedin: 'https://www.linkedin.com/in/muhammad-shahzad-attari-traders/',
  facebook: '',
};

// One entry per catalogue chapter, keyed by chapter number.
export const groups = {
  1: {
    slug: 'hand-and-foot-plates', cover: '1.3',
    title: 'Hand and Foot Locking Plates, 2 / 2.4 / 2.7 mm',
    short: 'Small plates for the bones of the hand and foot',
    intro: 'Locking plates in 2, 2.4 and 2.7 mm systems for the small bones of the hand and foot. The range covers straight compression and adaptation plates, plus T, Y, L and condylar shapes.',
  },
  2: {
    slug: 'distal-radius-plates', cover: '2.3',
    title: 'Distal Radius Locking Plates, 2.7 mm',
    short: 'Volar and dorsal wrist plates, plus radial head plates',
    intro: '2.7 mm titanium locking plates for the wrist, in volar and dorsal designs with different head-hole layouts. Plates for the radial head are listed here too.',
  },
  3: {
    slug: '2-7-mm-locking-plates', cover: '3.6',
    title: '2.7 mm Locking Plates, Mini Fragment System',
    short: 'Mini fragment compression, reconstruction and T plates',
    intro: 'The mini fragment system: 2.7 mm compression, reconstruction, T and one third tubular plates in titanium or SS316L, with a pediatric hip plate.',
  },
  4: {
    slug: '3-5-mm-locking-plates', cover: '4.15',
    title: '3.5 mm Locking Plates, Small Fragment System',
    short: 'Clavicle, humerus, tibia, fibula and calcaneal plates',
    intro: 'Our largest plate group. The 3.5 mm small fragment system includes straight and reconstruction plates, and anatomical plates for the clavicle, humerus, olecranon, tibia, fibula and calcaneus.',
  },
  5: {
    slug: '4-5-5-mm-locking-plates', cover: '5.7',
    title: '4.5 / 5 mm Locking Plates, Large Fragment System',
    short: 'Femur and proximal tibia plates',
    intro: 'The large fragment system for the femur and tibia: narrow and broad compression plates, reconstruction plates, and anatomical plates for the proximal tibia and the proximal and distal femur.',
  },
  6: {
    slug: 'dhs-dcs-angle-plates', cover: '6.2',
    title: 'DHS, DCS and Angle Plates',
    short: 'Dynamic hip and condylar fixation',
    intro: 'Dynamic hip screw (DHS) and dynamic condylar screw (DCS) plates in locking and standard versions, with angled blade plates and a trochanter stabilizing plate.',
  },
  7: {
    slug: 'bone-screws', cover: '7.8',
    title: 'Orthopedic Bone Screws: Cortical, Cancellous, Cannulated',
    short: 'Cortical, cancellous, cannulated and special screws',
    intro: 'Locking and non-locking screws to match our plates and nails, along with headless compression, Herbert, interference and anchor screws. Maxillofacial screws and their drivers are also here.',
  },
  8: {
    slug: 'craniomaxillofacial-plates', cover: '8.3',
    title: 'Craniomaxillofacial (CMF) Plates and Titanium Mesh',
    short: 'Facial, mandible and orbital plates, and titanium mesh',
    intro: 'Titanium plates for the face, orbit and mandible, in 1.5 mm non-locking and 2, 2.4 and 2.7 mm locking systems. The range also includes TMJ, reconstruction and mesh plates.',
  },
  9: {
    slug: 'interlocking-nails', cover: '9.11',
    title: 'Interlocking Nails for Femur, Tibia and Humerus',
    short: 'Femur, tibia and humerus nails',
    intro: 'Intramedullary nails for the femur, tibia and humerus in SS316L or titanium, including PFNA-type, PFN and Gamma-type nails. Elastic, Ender and Rush nails are available too.',
  },
  10: {
    slug: 'hip-prosthesis', cover: '10.3',
    title: 'Hip Prosthesis: Bipolar, Austin Moore, Thompson',
    short: 'Bipolar and unipolar hip prostheses',
    intro: 'Bipolar and unipolar hip prostheses in SS316L, with head diameters from 37 to 57 mm. Choose from fenestrated and non-fenestrated bipolar, Austin Moore, Thompson and Lazcano designs.',
  },
  11: {
    slug: 'spine-system', cover: '11.9',
    title: 'Spine Implants: Pedicle Screws, Rods and Cages',
    short: 'Pedicle screws, rods, plates and cages',
    intro: 'Implants for the cervical, thoracic and lumbar spine: anterior cervical plates, monoaxial and polyaxial pedicle screws, rods, crosslinks, and interbody cages in PEEK or titanium.',
  },
  12: {
    slug: 'pins-wires-staples', cover: '12.4',
    title: 'Orthopedic Pins, K-Wires, Schanz Screws and Staples',
    short: 'K-wires, Steinmann pins, Schanz screws and staples',
    intro: 'Steinmann pins, Kirschner wires, Schanz screws, guide wires, Ilizarov and olive wires, cerclage wire, drill bits and bone staples, in a wide choice of diameters and lengths.',
  },
  13: {
    slug: 'external-fixators', cover: '13.34',
    title: 'External Fixators: Rod, Rail and Ilizarov Systems',
    short: 'Rod, rail and Ilizarov systems',
    intro: 'Components for rod, rail and Ilizarov external fixation: clamps, connecting rods, full and partial rings, hinges, posts, plates and threaded or telescopic rods, in stainless steel and carbon fibre.',
  },
  14: {
    slug: 'instrument-sets', cover: '14.12',
    title: 'Orthopedic Instrument Sets',
    short: 'Complete sets for plating, nailing, hip and spine',
    intro: 'Instrument sets for plating, nailing, cannulated screws, hip prosthesis and spine procedures. Open any set to see everything it contains.',
  },
};

// Tabs on the home page.
export const tabs = [
  { name: 'Plates', groups: [1, 2, 3, 4, 5, 6] },
  { name: 'Screws, nails and wires', groups: [7, 9, 12] },
  { name: 'Hip and spine', groups: [10, 11] },
  { name: 'CMF, fixators and instruments', groups: [8, 13, 14] },
];

// Schanz screw size table, catalogue page 53 (thread / total length, mm).
export const schanz = [
  ['4.0', '20 / 80, 30 / 100, 40 / 125, 40 / 150, 40 / 175'],
  ['4.5', '20 / 80, 30 / 100, 40 / 125, 40 / 150, 40 / 175'],
  ['5.0', '30 / 100, 40 / 125, 60 / 150, 60 / 175, 80 / 200, 80 / 250'],
  ['5.5', '30 / 100, 40 / 125, 60 / 150, 60 / 175, 80 / 200, 80 / 250'],
  ['6.0', '30 / 100, 40 / 125, 60 / 150, 60 / 175, 80 / 200, 80 / 250'],
  ['6.5', '80 / 200, 80 / 225, 80 / 250, 90 / 275, 100 / 300'],
];
