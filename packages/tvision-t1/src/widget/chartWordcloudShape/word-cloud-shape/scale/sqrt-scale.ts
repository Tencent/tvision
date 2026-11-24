import type { ContinuousScaleType } from '../scale/interface';

import { LinearScale } from '../scale/linear-scale';
import { ScaleEnum } from '../scale/type';
import {
  sqrt,
  square,
} from '../scale/utils/utils';

export class SqrtScale extends LinearScale {
  public override readonly type: ContinuousScaleType = ScaleEnum.Sqrt;

  public constructor() {
    super(sqrt, square);
  }

  public override clone(): SqrtScale {
    return new SqrtScale()
      .domain(this._domain, true)
      .range(this._range, true)
      .unknown(this._unknown)
      .clamp(this.clamp(), undefined, true)
      .interpolate(this._interpolate) as LinearScale;
  }
}
