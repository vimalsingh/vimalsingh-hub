declare module 'opentype.js' {
  export interface Path {
    toPathData(decimalPlaces?: number): string;
  }

  export interface Font {
    getPath(text: string, x: number, y: number, fontSize: number): Path;
    getAdvanceWidth(text: string, fontSize: number): number;
  }

  export function loadSync(url: string): Font;

  const opentype: {
    loadSync: typeof loadSync;
  };
  export default opentype;
}
