import { Radar } from './radar';
import { mergeRect, extendRect } from '../../utils/drawUtil';
import IRenderItem from '../../interface/iRenderItem';
import BasicRenderItem from '../../render/BasicRenderItem';

export class RadarManager {
  public maps = {};
  public optionManager;
  public eventHandler;
  public indexIdColor = {};
  public localElement: IRenderItem;
  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }
  public setLocalElement(localElement: IRenderItem) {
    this.localElement = localElement;
  }
  public setEventHandler(eventHandler) {
    this.eventHandler = eventHandler;
  }
  public putRadar(radarParam, xIndex = 0) {
    const radar = new Radar();
    radar.setRadarParam(radarParam);
    radar.setOptionManager(this.optionManager);
    radar.setEventHandler(this.eventHandler);
    this.maps[xIndex] = radar;
  }
  public getRadar(xIndex = 0) {
    return this.maps[xIndex];
  }

  public getMaps() {
    return this.maps;
  }
  public calculate() {
    for (const xIndex in this.maps) {
      const radar = this.maps[xIndex];
      radar.calculate();
    }
    if (this.localElement) {
      this.localElement.dirtyItself();
    }
  }

  /* needRefresh() {
        let needRefresh = false;
        for (let xIndex in this.maps) {
            let radar = this.maps[xIndex];
            if (radar.needRefresh()) {
                needRefresh = true;
                return needRefresh;
            }
        }
    }
 */
  public draw(ctx) {
    for (const xIndex in this.maps) {
      const radar = this.maps[xIndex];
      radar.draw(ctx);
    }
  }

  public registerColor(radarIndex = 0, chartRadarId) {
    if (chartRadarId) {
      if (this.indexIdColor[radarIndex]) {
        if (this.indexIdColor[radarIndex][chartRadarId]) {
          return this.indexIdColor[radarIndex][chartRadarId];
        }
        let count = 0;
        for (const id in this.indexIdColor[radarIndex]) {
          if (this.indexIdColor[radarIndex][id]) {
            // eslint-disable-next-line no-plusplus
            count++;
          }
        }
        const color = this.optionManager.getPieColorByIndex(count);
        this.indexIdColor[radarIndex][chartRadarId] = color;
        return color;
      }
      const color = this.optionManager.getPieColorByIndex(0);
      this.indexIdColor[radarIndex] = {};
      this.indexIdColor[radarIndex][chartRadarId] = color;
      return color;
    }
  }

  public unregisterColor(radarIndex = 0, chartRadarId: string) {
    if (chartRadarId && this.indexIdColor[radarIndex]) {
      delete this.indexIdColor[radarIndex][chartRadarId];
    }
  }
}

export class RadarManagerLocalItem extends BasicRenderItem {
  public radarManager: RadarManager;
  public setRadarManager(radarManager) {
    this.radarManager = radarManager;
  }
  public draw(ctx) {
    if (this.radarManager) {
      this.radarManager.draw(ctx);
    }
  }
  public getRect() {
    if (this.radarManager) {
      const maps = this.radarManager.getMaps();
      let rect;
      for (const index in maps) {
        const radar: Radar = maps[index];

        if (radar instanceof Radar) {
          rect = mergeRect(radar.getRect(), rect);
        }
      }
      return extendRect(rect, 4, 4);
    }
  }
}
