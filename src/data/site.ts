import { BuildingComplex, Route, TrainTrack, UtilityPole } from '@lucide/astro';

/**
 * Every company fact here comes from the Companies House record for SC805695
 * (https://find-and-update.company-information.service.gov.uk/company/SC805695), read on 25 December 2026.
 * Every "covers" line is the official scope of that activity in the ONS explanatory notes to UK SIC 2007.
 * Add nothing that has no source.
 */
export const company = {
  name: 'Infraforge Solutions',
  legalName: 'Infraforge Solutions Limited',
  number: 'SC805695',
  incorporated: '4 April 2024',
  type: 'Private limited company',
  registeredIn: 'Scotland',
  address: ['1 Albany Court', 'Gordon Street', 'Aberdeen', 'AB11 6FG'],
  record: 'https://find-and-update.company-information.service.gov.uk/company/SC805695',
};

/**
 * BEFORE LAUNCH: the source record gives no email address, phone number or form service.
 * Put the form service's address in `endpoint` (Formspree, Basin, your own API). While it is empty the
 * form falls back to a mailto: on the reserved .example domain, which reaches nobody.
 */
export const enquiry = {
  endpoint: '',
  mailto: 'mailto:enquiries@infraforge.example',
};

export const services = [
  {
    id: 'roads',
    photo: 'roadworks',
    alt: 'A road narrowed by red barriers and cones, an excavator working on the verge',
    code: '42110',
    official: 'Construction of roads and motorways',
    icon: Route,
    name: 'Roads and motorways',
    short: 'Streets, footways, surfacing and markings',
    line: 'New roads, streets and footways, and the surface work on top of them.',
    covers: [
      'Motorways, streets, roads and pedestrian ways',
      'Asphalt paving',
      'Road painting and marking',
      'Crash barriers and traffic signs',
      'Airfield runways',
    ],
  },
  {
    id: 'railways',
    photo: 'track',
    alt: 'Concrete sleepers laid on fresh ballast beside a running railway line',
    code: '42120',
    official: 'Construction of railways and underground railways',
    icon: TrainTrack,
    name: 'Railways',
    short: 'Surface and underground lines',
    line: 'Railway construction, on the surface and underground.',
    covers: [],
  },
  {
    id: 'utilities',
    photo: 'lineman',
    alt: 'A worker in a raised platform beside a steel electricity tower',
    code: '42220',
    official: 'Construction of utility projects for electricity and telecommunications',
    icon: UtilityPole,
    name: 'Power and telecoms lines',
    short: 'Distribution lines and their structures',
    line: 'Lines that carry electricity and communications, in town and over long distances.',
    covers: [
      'Long-distance power and communication lines',
      'Urban power and communication lines',
      'Power plants',
      'Buildings and structures that belong to the line',
    ],
  },
  {
    id: 'buildings',
    photo: 'house',
    alt: 'A new house under a green roof membrane, surrounded by scaffolding',
    code: '41100',
    official: 'Development of building projects',
    icon: BuildingComplex,
    name: 'Building projects',
    short: 'Homes and non-residential buildings',
    line: 'Homes and non-residential buildings, taken from funding to a finished project for sale.',
    covers: [],
  },
];
