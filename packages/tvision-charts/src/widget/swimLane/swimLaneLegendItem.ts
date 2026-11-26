import { TCloudLegendItem } from '../../component/legend/tCloudLegendItem';
import SwimLaneManager from './swimLaneManager';

export default class SwimLaneLegndItem extends TCloudLegendItem {
  public swimLaneManager: SwimLaneManager;
  public setSwimLaneManger(swimLaneManager) {
    this.swimLaneManager = swimLaneManager;
  }
  public onClick() {
    const disable = this.isDisable();
    const name = this.getName();
    if (this.swimLaneManager) {
      // 点击图例时，隐藏或显示name对应的swimPoint
      this.swimLaneManager.changeStatusMapVisible(name, !disable);
      // 刷新swimGroup
      this.swimLaneManager.dirty();
    }
  }
}
