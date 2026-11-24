export interface SymbolPoint {
  x: number;
  y: number;
  type: 'arc' | 'text';
  arcConfig?: {
    borderColor?: string;
    fillColor?: string;
    radius?: string;
  };
  textConfig?: {
    content: string;
    color?: string;
    font?: string;
    needRotate?: boolean;
    rotateAngle?: number;
    textDistance?: number;
  };
}
