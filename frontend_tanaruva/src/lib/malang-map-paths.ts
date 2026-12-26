export interface MalangDistrictPolygon {
  id: string;
  label: string;
  tx: number;
  ty: number;
  d: string;
  labelX: number;
  labelY: number;
}

/**
 * Geometri SVG poligon Kabupaten Malang diekstrak langsung dari FigCraft Tanaruva_UI
 * (viewBox 0 0 612 536) mencakup 16 gugus kecamatan utama, enklave Kota Batu & Kota Malang,
 * garis sungai Brantas, serta pesisir Samudra Hindia di selatan.
 */
export const MALANG_OCEAN_PATH = {
  tx: 0,
  ty: 392.7,
  d: "M0 12L130.8 0L154.2 35.1L206.7 46.7L265.1 52.6L317.7 64.3L370.2 70.1L422.8 40.9L463.7 23.4L492.9 5.9L612 13.9L612 143.3L0 143.3L0 12Z",
};

export const MALANG_COASTLINE_PATH = {
  tx: 130.8,
  ty: 392.7,
  d: "M0 0L23.4 35.1L75.9 46.7L134.3 52.6L186.9 64.3L239.4 70.1L292 40.9L332.9 23.4L362.1 5.9",
};

export const MALANG_RIVER_PATH = {
  tx: 154.2,
  ty: 124.1,
  d: "M99.2 0L128.4 29.2L151.8 58.4L157.6 93.4L140.1 128.5L122.6 163.5L93.4 181L52.5 181L0 175.2",
};

export const MALANG_ENCLAVES = [
  {
    name: "Batu",
    tx: 218.4,
    ty: 89,
    d: "M5.8 5.9L58.4 0L70.1 58.4L35 70.1L0 58.4L5.8 5.9Z",
    labelX: 253,
    labelY: 127,
  },
  {
    name: "Kota Malang",
    tx: 276.8,
    ty: 159.1,
    d: "M5.8 5.9L40.9 0L64.2 17.5L70.1 46.7L52.6 75.9L17.5 70.1L0 40.9L5.8 5.9Z",
    labelX: 312,
    labelY: 199,
  },
] as const;

export const MALANG_DISTRICT_POLYGONS: MalangDistrictPolygon[] = [
  {
    id: "ngantang",
    label: "Ngantang",
    tx: 107.4,
    ty: 77.4,
    d: "M0 23.3L35.1 0L76 11.6L81.8 58.4L46.8 93.4L17.6 64.2L0 23.3Z",
    labelX: 149,
    labelY: 118,
  },
  {
    id: "pujon",
    label: "Pujon",
    tx: 154.2,
    ty: 77.4,
    d: "M29.2 11.6L58.4 0L81.7 11.6L70 17.5L64.2 70L75.9 122.6L35 116.8L0 93.4L35 58.4L29.2 11.6Z",
    labelX: 200,
    labelY: 152,
  },
  {
    id: "karangploso",
    label: "Kr.ploso",
    tx: 276.8,
    ty: 71.5,
    d: "M0 17.5L5.8 0L40.9 0L40.9 87.6L5.8 93.5L11.7 75.9L0 17.5Z",
    labelX: 298,
    labelY: 111,
  },
  {
    id: "singosari",
    label: "Singosari",
    tx: 317.7,
    ty: 65.7,
    d: "M0 5.8L29.2 0L40.9 70.1L23.3 110.9L0 93.4L0 5.8Z",
    labelX: 334,
    labelY: 121,
  },
  {
    id: "lawang",
    label: "Lawang",
    tx: 346.9,
    ty: 65.7,
    d: "M0 0L35 17.5L40.9 52.5L11.7 70.1L0 0Z",
    labelX: 367,
    labelY: 99,
  },
  {
    id: "pakis",
    label: "Pakis",
    tx: 341,
    ty: 118.2,
    d: "M17.6 17.6L46.8 0L87.6 11.7L122.7 40.9L76 52.6L35.1 58.4L5.9 87.6L0 58.4L17.6 17.6Z",
    labelX: 403,
    labelY: 152,
  },
  {
    id: "dau",
    label: "Dau",
    tx: 189.2,
    ty: 147.4,
    d: "M29.2 0L64.2 11.7L99.3 0L93.4 17.6L87.6 52.6L105.1 81.8L70.1 93.5L11.7 76L0 46.8L40.9 52.6L29.2 0Z",
    labelX: 245,
    labelY: 204,
  },
  {
    id: "tumpang",
    label: "Tumpang",
    tx: 329.4,
    ty: 159.1,
    d: "M17.5 46.7L46.7 17.5L87.6 11.7L134.3 0L163.5 35.1L93.4 52.6L40.8 64.3L0 75.9L17.5 46.7Z",
    labelX: 404,
    labelY: 184,
  },
  {
    id: "wajak",
    label: "Wajak",
    tx: 311.8,
    ty: 223.4,
    d: "M17.6 11.6L58.4 0L64.3 40.8L111 40.8L181.1 58.4L163.6 87.6L93.5 93.4L40.9 75.9L0 40.8L17.6 11.6Z",
    labelX: 378,
    labelY: 272,
  },
  {
    id: "kepanjen",
    label: "Kepanjen",
    tx: 183.4,
    ty: 223.4,
    d: "M17.5 0L75.9 17.5L110.9 5.8L146 11.6L128.4 40.8L116.8 75.9L46.7 99.2L58.4 52.5L0 35L17.5 0Z",
    labelX: 264,
    labelY: 272,
  },
  {
    id: "gondanglegi",
    label: "Gondanglegi",
    tx: 294.3,
    ty: 264.2,
    d: "M17.5 0L58.4 35.1L111 52.6L52.6 87.6L0 87.6L5.9 35.1L17.5 0Z",
    labelX: 335,
    labelY: 324,
  },
  {
    id: "sumberpucung",
    label: "Sbr.pucung",
    tx: 142.5,
    ty: 258.4,
    d: "M40.9 0L99.3 17.5L87.6 64.2L81.7 111L0 87.6L23.3 46.7L40.9 0Z",
    labelX: 192,
    labelY: 326,
  },
  {
    id: "dampit",
    label: "Dampit",
    tx: 346.9,
    ty: 311,
    d: "M58.4 5.8L128.5 0L151.8 40.8L146 87.6L116.8 105.1L75.9 122.6L52.5 81.7L93.4 46.7L0 40.8L58.4 5.8Z",
    labelX: 438,
    labelY: 370,
  },
  {
    id: "donomulyo",
    label: "Donomulyo",
    tx: 130.8,
    ty: 299.3,
    d: "M11.7 46.7L93.4 70.1L99.3 23.3L169.4 0L163.5 52.5L146 81.7L134.3 146L75.9 140.1L23.4 128.5L0 93.4L11.7 46.7Z",
    labelX: 215,
    labelY: 396,
  },
  {
    id: "gedangan",
    label: "Gedangan",
    tx: 265.1,
    ty: 351.8,
    d: "M29.2 0L81.8 0L175.2 5.9L134.3 40.9L157.7 81.8L105.1 111L52.6 105.2L0 93.5L11.7 29.2L29.2 0Z",
    labelX: 338,
    labelY: 416,
  },
  {
    id: "poncokusumo",
    label: "Poncokusumo",
    tx: 370.2,
    ty: 194.2,
    d: "M52.6 17.5L122.7 0L134.4 40.8L122.7 87.6L52.6 70L5.9 70L0 29.2L52.6 17.5Z",
    labelX: 446,
    labelY: 235,
  },
];
