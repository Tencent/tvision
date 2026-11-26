import type {
  IRangeFactor,
  ScaleFishEyeOptions,
} from '../scale/interface';

import { calculateWholeRangeFromRangeFactor } from '../scale/utils/utils';
import {
  clamp,
  isNil,
  isValid,
} from '../util';

export abstract class BaseScale implements IRangeFactor {
  protected _wholeRange: any[] | null;
  protected _rangeFactorStart: number | null | undefined = null;
  protected _rangeFactorEnd?: number | null = null;
  protected _unknown: any;
  protected _fishEyeOptions?: ScaleFishEyeOptions;
  protected _fishEyeTransform?: (_output: number) => number;

  public rangeFactor(): [number, number];
  public rangeFactor(_: [number, number], slience?: boolean, clear?: boolean): this;
  public rangeFactor(_?: [number, number], slience?: boolean, clear?: boolean): this | any[] | null {
    if (!_) {
      if (clear) {
        this._wholeRange = null;
        this._rangeFactorStart = null;
        this._rangeFactorEnd = null;
        return this;
      }

      if (isValid(this._rangeFactorStart) && isValid(this._rangeFactorEnd)) {
        return [this._rangeFactorStart, this._rangeFactorEnd];
      }
      return null;
    }
    if (_.length === 2 && _.every((r) => r >= 0 && r <= 1)) {
      this._wholeRange = null;
      if (_[0] === 0 && _[1] === 1) {
        this._rangeFactorStart = null;
        this._rangeFactorEnd = null;
      } else {
        this._rangeFactorStart = _[0];
        this._rangeFactorEnd = _[1];
      }
    }

    return this;
  }

  public rangeFactorStart(): number;
  public rangeFactorStart(_: number, slience?: boolean): this;
  public rangeFactorStart(_?: number, _slience?: boolean): this | any {
    if (isNil(_)) {
      return this._rangeFactorStart;
    }
    if (_ >= 0 && _ <= 1) {
      this._wholeRange = null;
      if (_ === 0 && (isNil(this._rangeFactorEnd) || this._rangeFactorEnd === 1)) {
        this._rangeFactorStart = null;
        this._rangeFactorEnd = null;
      } else {
        this._rangeFactorStart = _;
        this._rangeFactorEnd = this._rangeFactorEnd ?? 1;
      }
    }

    return this;
  }

  public rangeFactorEnd(): number;
  public rangeFactorEnd(_: number, slience?: boolean): this;
  public rangeFactorEnd(_?: number, _slience?: boolean): this | any {
    if (isNil(_)) {
      return this._rangeFactorEnd;
    }
    if (_ >= 0 && _ <= 1) {
      this._wholeRange = null;
      if (_ === 0 && (isNil(this._rangeFactorStart) || this._rangeFactorStart === 0)) {
        this._rangeFactorStart = null;
        this._rangeFactorEnd = null;
      } else {
        this._rangeFactorEnd = _;
        this._rangeFactorStart = this._rangeFactorStart ?? 0;
      }
    }

    return this;
  }

  public unknown(): any[];
  public unknown(_: any): this;
  public unknown(_?: any): this | any {
    if (!arguments.length) {
      return this._unknown;
    }
    this._unknown = _;
    return this;
  }

  /** 内部变量对外抛出方法 */
  public get(key: string, defaultValue?: any) {
    return (this as any)?.[key] ?? defaultValue;
  }

  protected _calculateWholeRange(range: any[]) {
    if (this._wholeRange) {
      return this._wholeRange;
    }

    if (isValid(this._rangeFactorStart) && isValid(this._rangeFactorEnd) && range.length === 2) {
      this._wholeRange = calculateWholeRangeFromRangeFactor(range, [
        this._rangeFactorStart || 0,
        this._rangeFactorEnd || 0,
      ]);
      return this._wholeRange;
    }
    return range;
  }

  protected generateFishEyeTransform() {
    if (!this._fishEyeOptions) {
      this._fishEyeTransform = undefined;

      return;
    }
    const { distortion = 2, radiusRatio = 0.1, radius } = this._fishEyeOptions;
    const range = this.range();
    const first = range[0];
    const last = range[range.length - 1];
    const min = Math.min(first, last);
    const max = Math.max(first, last);
    const focus = clamp(this._fishEyeOptions.focus ?? 0, min, max);
    const rangeRadius = isNil(radius) ? (max - min) * radiusRatio : radius;
    let k0 = Math.exp(distortion);
    k0 = (k0 / (k0 - 1)) * rangeRadius;
    const k1 = distortion / rangeRadius;

    this._fishEyeTransform = (output: number) => {
      const delta = Math.abs(output - focus);

      if (delta >= rangeRadius) {
        return output;
      }

      if (delta <= 1e-6) {
        return focus;
      }
      const k = ((k0 * (1 - Math.exp(-delta * k1))) / delta) * 0.75 + 0.25;

      return focus + (output - focus) * k;
    };
  }

  public abstract range(): any[];
  public abstract domain(): any[];
  public abstract invert(d: any): any;

  public abstract calculateVisibleDomain(range: any[]): any[];
}
