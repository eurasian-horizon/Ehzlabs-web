import { pages } from './en.pages.ts';

export const en = {
  pages,
  skipToContent: 'Skip to content',
  menu: 'Menu',
  close: 'Close',
  goTo: 'Go to',
  mainNavigation: 'Main',
  footerNavigation: 'Footer',
  language: 'Language',
  talkToEngineer: 'Talk to an engineer',
  tagline: 'Trusted data for physical products.',

  nav: {
    products: 'Products',
    services: 'Services',
    regulations: 'EU dates',
    research: 'Research',
    trust: 'Trust centre',
    company: 'Company',
    allProducts: 'All products',
    allServices: 'All services',
  },
  footer: {
    portfolio: 'Everything we build',
    securityContact: 'Report a vulnerability',
    careers: 'Careers',
    insights: 'Insights',
    legal: 'Legal',
    legalNotice: 'Legal notice',
    privacy: 'Privacy',
    accessibility: 'Accessibility',
    photos: 'Photo credits',
  },

  readiness: {
    available: 'Available now',
    planned: 'Planned',
    'built-with-you': 'Built with you',
    'in-research': 'In research',
  },

  home: {
    title: 'Eurasian Horizon: digital product passports and digital twins',
    description:
      'Digital product passports for EU product requirements and digital twins for equipment and sites. Our engineers help protect the data behind both.',
    headline: 'Product passports and digital twins for European industry',
    intro:
      'We build digital product passports for EU product requirements and digital twins for equipment and sites. Our engineers help protect the data behind both.',
    demo: 'Ask for a demo',
    openPassport: 'Open a sample passport',
    tagTitle: 'Battery passport',
    tagText: 'Scan the code, as a repairer would, to open the sample record.',

    datesHeading: 'Next EU deadlines',
    datesLink: 'All dates, with sources',

    passportHeading: 'One battery, three views of its record',
    passportIntro:
      'A product passport is a digital record that travels with the product. Anyone can scan it, but each reader sees only what they are entitled to. Switch the reader and watch the fields open.',
    passportNote:
      'These views are illustrative. Who may read which field in a real passport depends on the rules for that product.',
    explorePassports: 'Explore digital product passports',

    twinHeading: 'Try the change on the model first',
    twinIntro:
      'A digital twin answers “what if” before anyone touches the machine. Take one pump that has to deliver less water. You can close a valve or slow the motor. Try both.',
    exploreTwins: 'Explore digital twins',

    servicesHeading: 'Engineers who work on your systems',
    servicesIntro:
      'Passports and twins are only as good as the data under them. We also take on the AI, security, privacy and integration work around them.',

    researchHeading: 'Questions we have not answered yet',
    researchIntro: 'Our research is kept apart from what we sell. Each project page states its question and what would count as an answer.',
    researchLink: 'See all research',

    contactHeading: 'Talk to the person who would do the work',
    contactIntro: (responseTime?: string) =>
      responseTime
        ? `Tell us the product, the deadline and what you already have. An engineer replies within ${responseTime}, and says so if we are not the right fit.`
        : 'Tell us the product, the deadline and what you already have. An engineer replies, and says so if we are not the right fit.',
    contactEmail: 'Work email',
    contactQuestion: 'What do you need to get done?',
    contactSend: 'Send to an engineer',
    contactRetention: (period: string) => `We keep your email and message for up to ${period}.`,
    contactNotConnected: 'Message storage is not set up, so this form does not send yet.',
  },

  pump: {
    title: 'Pump model',
    speed: 'Motor speed',
    valve: 'Valve opening',
    compare: 'Deliver 70 m³/h by',
    byValve: 'closing the valve',
    bySpeed: 'slowing the motor',
    reset: 'Reset to full flow',
    flow: 'Flow',
    head: 'Pressure (head)',
    power: 'Power drawn',
    pumpLine: 'What the pump gives',
    pipeLine: 'What the pipework needs',
    point: 'Working point',
    flowAxis: 'Flow, m³/h',
    headAxis: 'Head, m',
    chart: 'Chart of pressure against flow. The working point is where the two lines cross.',
    probe: (flow: string, pump: string, pipe: string) =>
      `At ${flow} m³/h the pump gives ${pump} m and the pipework needs ${pipe} m.`,
    probeHint: 'Point at the chart to read the lines at any flow.',
    full: (power: string) => `Full speed, valve open: the pump draws ${power} kW.`,
    saving: (now: string, other: string) =>
      `The pump draws ${now} kW. Closing the valve for the same flow would take ${other} kW.`,
    waste: (now: string, other: string) =>
      `The pump draws ${now} kW. Slowing the motor for the same flow, with the valve open, would take ${other} kW.`,
    note: 'Illustrative. The model uses standard pump laws, not measurements from a real machine.',
    noScript: 'The controls need JavaScript. The chart shows the pump at full speed with the valve open.',
  },

  passport: {
    title: 'Sample battery passport',
    fictional: 'Fictional data, for demonstration',
    viewAs: 'View this passport as',
    views: { public: 'Public', repairer: 'Repairer', authority: 'Authority' },
    closed: {
      public: 'Visible to everyone',
      repairer: 'Visible to repairers and authorities',
      authority: 'Only visible to authorities',
    },
    qrLabel: 'QR code that opens this sample passport',
    qrMissing: 'The QR code appears once the site has its address.',
  },
};

export type Copy = typeof en;
