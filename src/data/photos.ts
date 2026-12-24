// Every photograph on the site, with the credit its licence asks for. The files
// are in src/assets/photos under the same names. Credits show on /legal.
const ccBySa = { licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' };
const cc0 = { licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' };

export const photos = {
  duisburg: {
    alt: 'Aerial view of the Logport freight centre beside the Rhine in Duisburg, with rail lines, warehouses and rows of new cars',
    title: 'Logport I, April 2025',
    author: 'Hans Blossey',
    source: 'https://commons.wikimedia.org/wiki/File:Logport_I_Hans_Blossey_April_2025.jpg',
    ...ccBySa,
  },
  cars: {
    alt: 'Hundreds of new cars parked in rows at the Logport freight centre in Duisburg',
    title: 'Duisburg, logport I, 2020-03 CN-02',
    author: 'Steffen Schmitz',
    source: 'https://commons.wikimedia.org/wiki/File:Duisburg,_logport_I,_2020-03_CN-02.jpg',
    ...ccBySa,
  },
  'border-line': {
    alt: 'Railway tracks curving under overhead wires at Małaszewicze, on the border between Poland and Belarus',
    title: 'Małaszewicze, railway line 2',
    author: 'Grzegorz W. Tężycki',
    source: 'https://commons.wikimedia.org/wiki/File:Ma%C5%82aszewicze--19SfbCsb--railway-line-2.jpg',
    ...ccBySa,
  },
  pipework: {
    alt: 'White pipework with bolted flanges and a blue valve in a plant room',
    title: 'Industrial pipes factory image',
    author: 'rawpixel',
    source: 'https://www.rawpixel.com/image/5915775/image-public-domain-plant-camera',
    ...cc0,
  },
  robots: {
    alt: 'Yellow robot arms beside a conveyor on a factory line',
    title: 'Staeubli Robots line',
    author: 'Clemenspool',
    source: 'https://commons.wikimedia.org/wiki/File:Staeubli_Robots_line.jpg',
    ...cc0,
  },
  'control-room': {
    alt: 'Curved desk facing a wall of screens in the control room of the BESSY II research facility',
    title: 'Control room of BESSY II, 2025-06-28',
    author: 'Nylki',
    source: 'https://commons.wikimedia.org/wiki/File:Control_room_of_BESSY_II,_2025-06-28.jpeg',
    ...cc0,
  },
  circuit: {
    alt: 'Close view of chips and other parts on a blue circuit board',
    title: 'Computer Circuit',
    author: 'Lenharth Systems',
    source: 'https://stocksnap.io/photo/computer-circuit-G2DF3R79ZS',
    ...cc0,
  },
  containers: {
    alt: 'Stacked orange shipping containers with their identification numbers, in the port of Antwerp',
    title: 'Containers at Antwerp pic2',
    author: 'AlfvanBeem',
    source: 'https://commons.wikimedia.org/wiki/File:Containers_at_Antwerp_pic2.JPG',
    ...cc0,
  },
  'rolling-mill': {
    alt: 'Glowing steel bar passing through a rolling mill',
    title: 'Gerdau St. Paul Steel Mill',
    author: 'rawpixel',
    source: 'https://www.rawpixel.com/image/5964902/gerdau-st-paul-steel-mill-minnesota',
    ...cc0,
  },
} as const;

export type PhotoName = keyof typeof photos;
export const photoNames = Object.keys(photos) as [PhotoName, ...PhotoName[]];
