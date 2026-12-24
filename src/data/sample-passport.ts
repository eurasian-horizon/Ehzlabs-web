// Fictional values. Nothing here describes a real battery.
export const readers = ['public', 'repairer', 'authority'] as const;
export type Reader = (typeof readers)[number];

export interface PassportField {
  label: string;
  value: string;
  opensTo: Reader;
}

/** Each reader sees their own fields and those of every reader before them. */
export const canRead = (reader: Reader, field: PassportField): boolean =>
  readers.indexOf(reader) >= readers.indexOf(field.opensTo);

export const samplePassport: PassportField[] = [
  { label: 'Product', value: 'Sample traction battery, 62 kWh', opensTo: 'public' },
  { label: 'State of health', value: '93%', opensTo: 'repairer' },
  { label: 'Test reports', value: 'Sample test report (fictional)', opensTo: 'authority' },
  { label: 'Identifier', value: 'SAMPLE-0000-0062', opensTo: 'public' },
  { label: 'Maker', value: 'Example Cells GmbH (fictional)', opensTo: 'public' },
  { label: 'Chemistry', value: 'NMC 811', opensTo: 'public' },
  { label: 'Carbon footprint', value: '71 kg CO₂e per kWh', opensTo: 'public' },
  { label: 'Charge cycles so far', value: '412', opensTo: 'repairer' },
];
