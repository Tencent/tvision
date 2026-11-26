import Rect, { RectSize } from '../interface/Rect';
import { isFun, quicklyForEach } from './commonUtil';
import { clipDrawRect, validateRect } from './drawUtil';
import { loadImage } from './imageUtils';

export enum ImageStatus {
  Loading = 'Loading',
  Success = 'Success',
  Error = 'Error',
}

export interface ImageResult {
  width?: number;
  height?: number;
  url: string;
  image?: any;
  status: ImageStatus;
  listener: Array<any>;
}
class ImageManager {
  map: Record<string, ImageResult> = {};
  public fetchImage(url: string, success: () => void) {
    if (url) {
      let result = this.getImageResult(url);
      if (!result) {
        result = this.createItem(url);
        this.map[url] = result;
      }
      if (result) {
        if (ImageStatus.Success === result.status) {
          success?.();
          return;
        }
        if (ImageStatus.Loading === result.status) {
          if (isFun(success)) {
            result.listener.push(success);
          }
          loadImage(url, ({ width, height, image }) => {
            let res = this.map[url];
            if (!res) {
              res = this.createItem(url);
              this.map[url] = res;
            }
            res.width = width;
            res.height = height;
            res.image = image;
            res.status = ImageStatus.Success;

            quicklyForEach(this.map[url].listener, (fun) => {
              fun();
            });
            this.map[url].listener = [];
          }, () => {
            const res = this.map[url];
            if (res) {
              res.status = ImageStatus.Error;
            }
          });
        }
      }
    }
  }
  public createItem(url: string): ImageResult {
    return {
      status: ImageStatus.Loading,
      listener: [],
      url,
    };
  }
  public getImageResult(url: string): ImageResult | undefined  {
    return this.map[url];
  }
}

export function drawImage(
  ctx: CanvasRenderingContext2D,
  image: any,
  targetRect: Rect,
  imageSize: RectSize,
  clipRect: Rect,
) {
  const drawTask = (ctx: CanvasRenderingContext2D) => {
    ctx.drawImage(
      image,
      0, 0, imageSize.width, imageSize.height,
      targetRect.x, targetRect.y, targetRect.width, targetRect.height,
    );
  };
  if (validateRect(clipRect)) {
    clipDrawRect(ctx, (ctx) => {
      drawTask(ctx);
    }, clipRect);
  } else {
    ctx.save();
    drawTask(ctx);
    ctx.restore();
  }
}


export const imageManagerInstance = new ImageManager();
