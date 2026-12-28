export type WallTileWidthClass = 'wide' | 'medium' | 'standard';

export interface WallTileEntry {
  asset: string;
  src: string;
  focusX: number;
  focusY: number;
  widthClass: WallTileWidthClass;
}

export const FACE_FOCUS_MAP: Record<string, [number, number]> = {
  'flow/01.webp': [0.6, 0.76],
  'flow/02.webp': [0.58, 0.6],
  'flow/03.webp': [0.51, 0.32],
  'flow/04.webp': [0.74, 0.54],
  'flow/05.webp': [0.56, 0.17],
  'flow/06.webp': [0.69, 0.47],
  'flow/07.webp': [0.7, 0.43],
  'flow/08.webp': [0.56, 0.34],
  'flow/09.webp': [0.73, 0.37],
  'flow/10.webp': [0.73, 0.55],
  'flow/11.webp': [0.57, 0.43],
  'flow/12.webp': [0.54, 0.43],
  'flow/13.webp': [0.53, 0.2],
  'flow/14.webp': [0.5, 0.24],
  'flow/15.webp': [0.59, 0.53],
  'flow/16.webp': [0.42, 0.19],
  'flow/17.webp': [0.34, 0.29],
  'flow/18.webp': [0.5, 0.52],
  'flow/19.webp': [0.5, 0.68],
  'flow/20.webp': [0.67, 0.49],
  'group.webp': [0.5, 0.43],
  'rakhi.webp': [0.51, 0.55],
  'welcome.webp': [0.61, 0.36],
};

const ROW_ASSETS: string[][] = [
  ['flow/01.webp', 'group.webp', 'flow/02.webp', 'flow/03.webp', 'flow/04.webp', 'flow/05.webp'],
  ['flow/06.webp', 'rakhi.webp', 'flow/07.webp', 'flow/08.webp', 'flow/09.webp', 'flow/10.webp'],
  ['flow/11.webp', 'welcome.webp', 'flow/12.webp', 'flow/13.webp', 'flow/14.webp', 'flow/15.webp'],
  ['flow/16.webp', 'flow/17.webp', 'flow/18.webp', 'flow/19.webp', 'flow/20.webp', 'flow/01.webp'],
];

const ROW_WIDTH_CLASSES: WallTileWidthClass[][] = [
  ['medium', 'wide', 'standard', 'wide', 'standard', 'medium'],
  ['medium', 'wide', 'standard', 'wide', 'standard', 'medium'],
  ['medium', 'wide', 'standard', 'wide', 'standard', 'medium'],
  ['medium', 'standard', 'medium', 'wide', 'wide', 'standard'],
];

export const WALL_ROWS: WallTileEntry[][] = ROW_ASSETS.map((assets, rIdx) =>
  assets.map((asset, cIdx) => {
    const [focusX, focusY] = FACE_FOCUS_MAP[asset] ?? [0.5, 0.43];
    return {
      asset,
      src: `/assets/${asset}`,
      focusX,
      focusY,
      widthClass: ROW_WIDTH_CLASSES[rIdx][cIdx],
    };
  })
);

export const ALL_UNIQUE_WALL_ASSETS: string[] = Object.keys(FACE_FOCUS_MAP);
