// Text for every page except the homepage. Statements about how the company
// works are [slots] until someone confirms them. Pages leave slots out, except
// the legal notice and the privacy page, where a gap has to be seen.
export const pages = {
  capabilities: {
    dpp: 'Product passports',
    'digital-twin': 'Digital twins',
    blockchain: 'Blockchain',
    ai: 'AI',
    security: 'Security',
    privacy: 'Privacy',
  },
  breadcrumb: 'You are here',
  needsLegalReview: '[Needs legal review: this text is a structure, not final legal wording]',
  doesNot: 'What it does not do',

  products: {
    title: 'Products',
    lead: 'Software for the record of a product and the model of a machine. Each page says what it does and what it does not do.',
    empty: 'No products are on sale yet. See the services we build with you, or the full portfolio.',
  },
  product: {
    kind: { available: 'Product, available now', planned: 'Product, planned' },
    demo: 'Ask for a demo',
    openDemo: { passport: 'Open a sample passport', twin: 'Try the pump model' },
    demoTitle: { passport: 'See a passport as three readers do', twin: 'Two ways to deliver less water' },
    demoText: {
      passport: 'Switch the reader and watch the fields open. The battery and its data are fictional.',
      twin: 'This small model shows the idea: change one setting and see what the whole system does.',
    },
    ask: 'Ask about this product',
    facts: {
      heading: 'Facts',
      version: 'Version',
      hosting: 'Hosting',
      price: 'Price from',
      interfaces: 'Interfaces',
      securityContact: 'Security contact',
      reviewed: 'Reviewed on',
    },
    does: 'What it does',
    proof: 'Proof',
    proofMethod: 'How it was measured',
    demoHeading: 'Ask for a demo',
    demoIntro: 'Tell us what you make or run, and what you need to decide.',
    demoQuestion: 'What should the demo show?',
    demoSend: 'Ask for a demo',
    plannedHeading: 'Not on sale yet',
    plannedIntro: 'This product is planned. Tell us what you would need from it.',
  },

  services: {
    title: 'Services',
    lead: 'Work we do with you, on your systems. Every project runs in the same four steps, and each step leaves you with something you keep.',
    empty: 'No services are listed yet. See the products you can buy, or the full portfolio.',
  },
  service: {
    kind: 'Service, built with you',
    describe: 'Describe your project',
    facts: { heading: 'Facts', length: 'Typical length', price: 'Starts from', team: 'Team', reviewed: 'Reviewed on' },
    stepsHeading: 'How a project runs',
    generalSteps: {
      frame: 'Agree the goal, the limits and how we will know it worked.',
      prove: 'Test on something small and real before committing to a build.',
      build: 'Do the work in your environment, with your team.',
      handOver: 'Document it, so you can run it without us.',
    },
    steps: { frame: 'Frame', prove: 'Prove', build: 'Build', handOver: 'Hand over' },
    youGet: 'You get:',
    projectHeading: 'Describe your project',
    projectIntro: 'Tell us the decision or deadline behind it and what you already have.',
    projectQuestion: 'What do you need to get done?',
    projectSend: 'Send your project',
  },
  rules: {
    heading: 'Dates that matter',
    planned: 'Planned',
    source: 'Source',
    checked: (date: string) => `checked ${date}`,
    note: 'Planned dates can move. This is not legal advice.',
    all: 'All EU dates',
  },
  regulations: {
    title: 'EU dates for product data, security and AI',
    lead: 'The deadlines our work is built around. Each one links to the official source and shows the day we last checked it.',
    ask: 'Ask about a deadline',
    fields: [
      { offer: 'product-passports', heading: 'Product passports' },
      { offer: 'security-review', heading: 'Cyber Resilience Act' },
      { offer: 'ai-engineering', heading: 'AI Act' },
    ],
    help: (offer: string) => `See how we help: ${offer}`,
    battery: {
      heading: 'The battery passport in brief',
      items: [
        {
          question: 'Which batteries need one?',
          answer: 'Batteries for electric vehicles, for e-bikes, e-mopeds and e-scooters, home storage batteries and industrial batteries.',
        },
        {
          question: 'Who has to provide it?',
          answer: 'The company that places the finished battery on the EU market. Suppliers of single components or modules do not carry this duty.',
        },
        {
          question: 'How do people reach it?',
          answer: 'Through a QR code that links the battery to its record.',
        },
        {
          question: 'What does it hold?',
          answer: 'The battery’s identity and technical data, its maker, its performance and durability, what is needed to repair, reuse and recycle it, and sustainability information.',
        },
      ],
      source: 'European Commission, battery passport',
      sourceUrl: 'https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/batteries_en',
      checkedOn: '2026-12-24',
      sample: 'Open a sample passport',
    },
  },

  research: {
    title: 'Research',
    lead: 'Open questions we are working on. None of this is for sale.',
    empty: 'No research topics are published yet. See the products and services you can use now.',
    noProjects: 'No project on this topic is published yet.',
    questions: 'Questions',
    doesNot: 'What it does not cover',
  },
  project: {
    kind: (start?: string, end?: string) =>
      start && end ? `Research project, not for sale, ${start} to ${end}` : 'Research project, not for sale',
    join: 'Work on this with us',
    method: 'What we are testing',
    outputs: 'Outputs',
    outputsEmpty: 'No outputs yet.',
    columns: { date: 'Date', output: 'Output', access: 'Access' },
    access: { open: 'Open', 'partners-only': 'Partners only' },
    didNotWork: 'What did not work',
    didNotWorkEmpty: 'Nothing to report yet.',
    partners: 'Partners',
    funding: 'Funding',
    grant: 'Grant number',
    noFunding: 'This project has no outside funding.',
    euEmblem: 'Flag of the European Union',
    eu: { funded: 'Funded by the European Union', 'co-funded': 'Co-funded by the European Union' },
    partnerHeading: 'Work on this question with us',
    partnerIntro: 'Tell us what you could bring: data, a site to test on, or a related project.',
    partnerQuestion: 'What could you bring to this project?',
  },

  portfolio: {
    title: 'Everything we build',
    lead: 'Sorted by how close it is to use. Nothing here is listed as available unless you can buy it today.',
    readiness: 'Readiness',
    capability: 'Capability',
    all: 'All stages',
    any: 'Any',
    columns: { name: 'Name', summary: 'What it does', capability: 'Capability', readiness: 'Readiness' },
    count: (count: number) => (count === 1 ? '1 entry' : `${count} entries`),
    none: 'Nothing matches both filters.',
    reset: 'Show everything',
  },

  trust: {
    title: 'Trust centre',
    lead: 'What we do with data, what this website does, and how to report a security problem.',
    security: 'Security practices',
    securityItems: [
      '[Access control: who can reach customer systems, and how that is reviewed]',
      '[Updates: how fast security fixes are applied]',
      '[Backups and recovery]',
      '[Incident response: who is told, and how fast]',
    ],
    data: 'Data handling',
    dataWebsite: (retention?: string) =>
      `The enquiry form is the only place this website asks for personal data. It stores your email address, your message and the time you sent it${retention ? `, for up to ${retention}` : ''}. The privacy page also covers network addresses and server logs.`,
    dataCustomers: '[How customer data in products and projects is stored, separated and deleted]',
    processors: 'Sub-processors and hosting',
    processorsText: '[Each sub-processor: name, purpose and region]',
    hosting: 'Hosting',
    report: 'Report a vulnerability',
    reportText: (email?: string) =>
      `${email ? `Write to ${email}` : 'Use the contact form'}. Include the address or product, the steps to repeat the problem, and what someone could do with it.`,
    reportTerms: '[Reply time, and the terms under which you may test our systems]',
    accessibility: 'Accessibility',
    accessibilityText: 'Our target is WCAG 2.2 level AA. The statement lists what has been tested and what has not.',
    accessibilityLink: 'Read the accessibility statement',
    passport: 'Site passport',
    passportText: 'We ask products to carry a record of themselves. This is the record for this website.',
    passportFacts: {
      audit: 'Last outside audit',
      auditMissing: 'None yet',
      weight: 'Homepage weight, before compression',
      script: 'JavaScript on the homepage',
      thirdParties: 'Third-party requests',
      cookies: 'Cookies',
      measured: 'Measured on',
      pages: (count: number, pages: number) => `${count}, across ${pages} pages`,
    },
  },

  company: {
    title: 'Company',
    lead: 'Eurasian Horizon builds digital product passports and digital twins, and offers services in AI, security, privacy and blockchain.',
    pieces: 'How the pieces work together',
    piecesNote: 'This shows how the fields connect. It is not one product.',
    pieceItems: [
      { verb: 'Capture', field: 'Digital twin', text: 'Live state from sensors, machines and design files' },
      { verb: 'Record', field: 'Product passport', text: 'One structured record for each product' },
      { verb: 'Prove', field: 'Blockchain', text: 'Tamper-evident history between companies' },
      { verb: 'Interpret', field: 'AI', text: 'Answers and warnings drawn from the record' },
    ],
    protect: {
      verb: 'Protect',
      text: 'Security and privacy engineering can support every step, from device identity to who may read which field',
    },
    purpose: 'One purpose',
    purposeText: 'The six fields share one aim: making data about real things reliable enough to act on.',
    labels: 'How we label our work',
    labelsIntro: 'Everything in the portfolio is one of three kinds, so you can tell what exists.',
    labelItems: [
      { type: 'product', name: 'Product', text: 'Software we own and sell. You can buy it today, unless it says planned.' },
      { type: 'service', name: 'Service', text: 'Work we do for a client, with a length and a starting price.' },
      { type: 'research', name: 'Research', text: 'A project that explores an open question. It is not for sale.' },
    ],
    facts: { heading: 'Facts', legalName: 'Legal name', founded: 'Founded', team: 'Team', locations: 'Locations' },
    careers: 'Careers',
    careersText: '[Open roles, or a sentence saying there are none]',
  },

  insights: {
    title: 'Insights',
    lead: 'Articles on product data, the rules that shape it, and what our projects find.',
    empty: 'No articles are published yet. Until then, the research page shows what we are working on.',
    emptyLink: 'See research',
    byline: (author: string, published: string) => `${author}, ${published}`,
    updated: (date: string) => `Updated ${date}`,
  },

  contact: {
    title: 'Contact',
    otherWays: 'Other ways to reach us',
    email: 'Email',
    security: 'Security reports',
    location: 'Locations',
    sentTitle: 'We have received your message',
    sentText: (responseTime?: string) =>
      responseTime ? `An engineer replies within ${responseTime}, to the address you gave.` : 'An engineer replies to the address you gave.',
    helps: 'What helps us answer',
    helpsItems: [
      'The product, machine or site it is about',
      'The deadline or decision behind it',
      'The data and systems you already have',
    ],
    sentLink: 'Back to the homepage',
    errorTitle: 'Your message was not sent',
  },
  form: {
    trap: 'Leave this field empty',
    problems: {
      email: {
        missing: 'Enter your email address, so we can reply.',
        invalid: 'Enter a full address, such as name@company.com.',
        tooLong: 'Enter an address of 254 characters or fewer.',
      },
      message: {
        missing: 'Write what you need. One sentence is enough.',
        invalid: 'Write what you need. One sentence is enough.',
        tooLong: 'Shorten your message to 4,000 characters or fewer.',
      },
    },
    notices: {
      trapped: (email?: string) =>
        email
          ? `Your browser filled a hidden field. Turn off autofill for this form and try again, or email us directly at ${email}.`
          : 'Your browser filled a hidden field. Turn off autofill for this form and try again.',
      fix: 'Nothing was sent yet. Correct the marked fields and send again.',
      unreadable: 'The form could not be read, and nothing was sent. Write your message again below.',
      tooMany: (minutes: number) =>
        `Too many messages came from your network. Nothing was sent. Try again in ${minutes} minutes.`,
      failed: 'We could not save your message, so nothing was sent. Your text is still below. Try again.',
      notConnected: 'This form is not connected yet, so nothing was sent.',
    },
  },

  legal: {
    title: 'Legal notice',
    lead: 'Who runs this website.',
    items: {
      legalName: 'Company',
      address: 'Address',
      representative: 'Represented by',
      registration: 'Registration number',
      email: 'Email',
    },
    sections: [
      { heading: 'Tax number', text: '[VAT number, if the law requires it here]' },
      { heading: 'Responsible for content', text: '[Name and address, if the law requires it here]' },
      { heading: 'Liability and copyright', text: '[Wording from counsel]' },
      { heading: 'Typeface', text: 'This website uses Sofia Sans and Sofia Sans Semi Condensed, under the SIL Open Font License 1.1.' },
    ],
    photos: 'Photographs',
    photosText: 'We crop and resize these photographs. The places and companies in them have no connection with us.',
    photoBy: (author: string) => `by ${author}`,
  },

  privacy: {
    title: 'Privacy',
    lead: 'This website sets no cookies and loads nothing from other companies. The enquiry form is the only place it asks for personal data.',
    sections: (facts: { controller: string; email: string; retention: string; hosting: string; minutes: number }) => [
      { heading: 'Who is responsible', text: [`${facts.controller}. Write to ${facts.email}.`] },
      {
        heading: 'What the enquiry form stores',
        text: [
          'Your email address, your message and the time you sent it. If you write from the page of a product, service or research project, the name of that product, service or topic is added to the message.',
          `We use this to answer you. We delete it within ${facts.retention}.`,
          `To stop floods of messages, the server counts messages per network address. It keeps the address in memory for ${facts.minutes} minutes and never writes it to a file.`,
        ],
      },
      { heading: 'Legal basis', text: ['[Legal basis for answering enquiries]'] },
      { heading: 'Who receives the data', text: ['[People and companies that can read enquiries]'] },
      {
        heading: 'Hosting and server logs',
        text: [`${facts.hosting}.`, '[What the hosting provider logs, and for how long]'],
      },
      { heading: 'Your rights', text: ['[Rights of access, correction, deletion and objection, and how to use them]'] },
      { heading: 'Complaints', text: ['[Responsible data protection authority]'] },
    ],
  },

  accessibility: {
    title: 'Accessibility statement',
    lead: 'Our target is the Web Content Accessibility Guidelines (WCAG) 2.2, level AA. No outside auditor has checked the site yet.',
    tested: 'Tested so far',
    testedItems: [
      'Automated scans of every type of page, on wide and narrow screens',
      'Moving through every type of page with the Tab key, checked by script',
      'Using the menus, the sample passport and the pump model with a keyboard',
      'Width of 320 pixels, which equals 400% zoom on a 1280 pixel screen',
      'Text at 200%',
      'Long German and Russian words on the homepage',
      'The sample passport and the portfolio filters without JavaScript',
      'Chrome, Firefox and WebKit, the engine behind Safari, on a Mac',
      'High-contrast colours and reduced motion, imitated in Chrome',
    ],
    notTested: 'Not tested yet',
    notTestedItems: ['Screen readers', 'Safari itself and real phones', 'High-contrast mode on a Windows computer'],
    checked: (date: string) => `Last run on ${date}.`,
    report: 'Report a barrier',
    reportText: (email?: string) =>
      `${email ? `Write to ${email}` : 'Use the contact form'} and tell us the page and what went wrong.`,
    enforcement: 'Enforcement',
    enforcementText: '[Responsible authority, if the law requires it here]',
  },

  notFound: {
    title: 'Page not found',
    lead: 'The address may be mistyped, or the page may have moved.',
    links: 'Try one of these instead',
  },
};
