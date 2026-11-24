import type {
  BimapType,
  ContinuousScaleType,
  IContinuousScale,
  InterpolateType,
  NiceType,
  PolymapType,
  ScaleFishEyeOptions,
  TickData,
  TransformType,
} from '../scale/interface';

import { BaseScale } from '../scale/base-scale';
import { interpolate } from '../scale/utils/interpolate';
import {
  bimap,
  identity,
  polymap,
} from '../scale/utils/utils';
import {
  clamper,
  interpolateNumber,
  interpolateNumberRound,
  isNil,
  isValid,
  toNumber,
} from '../util';

export class ContinuousScale extends BaseScale implements IContinuousScale {
  public readonly type: ContinuousScaleType;

  public _clamp: (_x: number) => number;
  public _autoClamp?: boolean;

  protected transformer: TransformType;
  protected untransformer: TransformType;

  protected _niceDomain?: number[];
  protected _niceType?: NiceType;
  protected _domain: number[];
  protected _range: any[];
  protected override _unknown: any = undefined;
  protected _forceAlign: boolean;

  protected _output?: (_x: number) => number;
  protected _input?: (_x: number) => number;
  protected _interpolate: InterpolateType<any>;
  protected _piecewise: BimapType<any> | PolymapType<any>;
  protected _domainValidator?: (_val: number) => boolean;

  public constructor(transformer: TransformType = identity, untransformer: TransformType = identity) {
    super();
    this.transformer = transformer;
    this.untransformer = untransformer;

    this._forceAlign = true;
    this._domain = [0, 1];
    this._range = [0, 1];
    this._clamp = identity;
    this._piecewise = bimap;
    this._interpolate = interpolate;
  }

  public calculateVisibleDomain(range: any[]) {
    if (isValid(this._rangeFactorStart) && isValid(this._rangeFactorEnd) && range.length === 2) {
      const d0 = this.invert(range[0]);
      const d1 = this.invert(range[1]);

      return [d0, d1];
    }

    return this._niceDomain ?? this._domain;
  }

  public fishEye(): ScaleFishEyeOptions;
  public fishEye(options: ScaleFishEyeOptions, slience?: boolean, clear?: boolean): this;
  public fishEye(options?: ScaleFishEyeOptions, slience?: boolean, clear?: boolean): this | ScaleFishEyeOptions {
    if (options || clear) {
      this._fishEyeOptions = options;
      this._fishEyeTransform = undefined;

      return this.rescale(slience);
    }
    if (!this._fishEyeOptions) {
      return this;
    }
    return this._fishEyeOptions;
  }

  public scale(x: any): any {
    x = Number(x);
    if (Number.isNaN(x) || (this._domainValidator && !this._domainValidator(x))) {
      return this._unknown;
    }
    if (!this._output) {
      this._output = (this._piecewise as PolymapType<any>)(
        (this._niceDomain ?? this._domain).map(this.transformer),
        this._calculateWholeRange(this._range),
        this._interpolate,
      );
    }
    const output = this._output(this.transformer(this._clamp(x)));

    return this._fishEyeTransform ? this._fishEyeTransform(output) : output;
  }

  public invert(y: any): any {
    if (!this._input) {
      this._input = (this._piecewise as PolymapType<any>)(
        this._calculateWholeRange(this._range),
        (this._niceDomain ?? this._domain).map(this.transformer),
        interpolateNumber,
      );
    }
    return this._clamp(this.untransformer(this._input(y)));
  }

  public domain(): any[];
  public domain(_: any[], slience?: boolean): this;
  public domain(_?: any[], slience?: boolean): this | any[] {
    if (!_) {
      return (this._niceDomain ?? this._domain).slice();
    }
    this._domainValidator = undefined;
    this._niceType = undefined;
    this._niceDomain = undefined;
    const nextDomain = Array.from(_, toNumber) as [number, number];

    this._domain = nextDomain;
    return this.rescale(slience);
  }

  public range(): any[];
  public range(_: any[], slience?: boolean): this;
  public range(_?: any[], slience?: boolean): this | any[] {
    if (!_) {
      return this._range.slice();
    }

    const nextRange = Array.from(_) as [number, number];
    this._range = nextRange;
    return this.rescale(slience);
  }

  public rangeRound(_: any[], slience?: boolean): this {
    const nextRange = Array.from(_) as [number, number];
    this._range = nextRange;
    this._interpolate = interpolateNumberRound;
    return this.rescale(slience);
  }

  public rescale(slience?: boolean): this {
    if (slience) {
      return this;
    }
    const domain = this._niceDomain ?? this._domain;
    const domainLength = domain.length;
    const rangeLength = this._range.length;
    let n = Math.min(domainLength, rangeLength);

    if (domainLength && domainLength < rangeLength && this._forceAlign) {
      // insert steps to domain
      const deltaStep = rangeLength - domainLength + 1;
      const last = domain[domainLength - 1];
      const delta = domainLength >= 2 ? (last - domain[domainLength - 2]) / deltaStep : 0;

      for (let i = 1; i <= deltaStep; i++) {
        domain[domainLength - 2 + i] = last - delta * (deltaStep - i);
      }
      n = rangeLength;
    }

    if (this._autoClamp) {
      this._clamp = clamper(domain[0], domain[n - 1]);
    }
    this._piecewise = n > 2 ? polymap : bimap;
    this._output = undefined;
    this._input = undefined;
    this._wholeRange = null;

    this.generateFishEyeTransform();
    return this;
  }

  public clamp(): boolean;
  public clamp(_: boolean, f?: (x: number) => number, slience?: boolean): this;
  public clamp(_?: boolean, f?: (x: number) => number, slience?: boolean): this | boolean {
    if (!arguments.length) {
      return this._clamp !== identity;
    }
    if (f) {
      this._autoClamp = false;
      this._clamp = f;
    } else {
      this._autoClamp = !!_;
      // this._clamp = _ ? undefined : identity;
      this._clamp = identity;
    }

    return this.rescale(slience);
  }

  public interpolate(): InterpolateType<any>;
  public interpolate(_: InterpolateType<any>, slience?: boolean): this;
  public interpolate(_?: InterpolateType<any>, slience?: boolean) {
    if (!arguments.length) {
      return this._interpolate;
    }
    if (_) {
      this._interpolate = _;
    }
    return this.rescale(slience);
  }

  public ticks(_count = 10): any[] {
    return [];
  }

  public tickData(count = 10): TickData[] {
    const ticks = this.ticks(count);
    return (ticks ?? []).map((tick, index) => {
      const scaledValue = this.scale(tick);
      return {
        index,
        tick,
        value: (scaledValue - this._range[0]) / (this._range[1] - this._range[0]),
      };
    });
  }

  public override rangeFactor(): [number, number];
  public override rangeFactor(_: [number, number], slience?: boolean): this;
  public override rangeFactor(_?: [number, number], _slience?: boolean): this | any[] {
    if (!_) {
      return super.rangeFactor();
    }
    super.rangeFactor(_);
    this._output = undefined;
    this._input = undefined;

    return this;
  }

  public override rangeFactorStart(): number;
  public override rangeFactorStart(_: number, slience?: boolean): this;
  public override rangeFactorStart(_?: number, _slience?: boolean): this | any {
    if (isNil(_)) {
      return super.rangeFactorStart();
    }
    super.rangeFactorStart(_);
    this._output = undefined;
    this._input = undefined;

    return this;
  }

  public override rangeFactorEnd(): number;
  public override rangeFactorEnd(_: number, slience?: boolean): this;
  public override rangeFactorEnd(_?: number, _slience?: boolean): this | any {
    if (isNil(_)) {
      return super.rangeFactorEnd();
    }
    super.rangeFactorEnd(_);
    this._output = undefined;
    this._input = undefined;

    return this;
  }

  public forceAlignDomainRange(): boolean;
  public forceAlignDomainRange(enable: boolean): this;
  public forceAlignDomainRange(forceAlign?: boolean): this | boolean {
    if (!arguments.length) {
      return this._forceAlign;
    }
    this._forceAlign = !!forceAlign;
    return this;
  }
}
