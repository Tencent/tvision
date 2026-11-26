import { queryHoverData, queryNotInData } from '../utils/dataUtil';
import { quicklyForEach } from '../utils/commonUtil';

export default class SelectedManager<T> {
  data: Array<T> = [];
  init(data: Array<T> = []) {
    this.data = data;
  }
  adds(elements: Array<T>) {
    quicklyForEach(elements, (ele) => {
      if (this.data.indexOf(ele) < 0) {
        this.data.push(ele);
      }
    });
  }
  addAndCallback(elements: Array<T>, callback: (arr: Array<T>) => void) {
    this.adds(elements);
    callback?.(elements);
  }
  remove(elements: Array<T> | T): Array<T> {
    if (elements instanceof Array) {
      const result =  queryNotInData(this.data, elements);
      const beRemove = queryNotInData(this.data, elements);
      this.data = result;
      return beRemove;
    }
    if (!elements) {
      const index = this.data.indexOf(elements);
      if (index >= 0) {
        this.data = this.data.concat();
        this.data.splice(index, 1);
        return [elements];
      }
    }
    return [];
  }
  removeAndCallback(elements: Array<T> | T, callback: (arr: Array<T>) => void): Array<T> {
    const result = this.remove(elements);
    callback?.(result.concat());
    return result;
  }
}

export class HoverManager<T> {
  waitLeave: Array<T>;
  waitHover: Array<T>;
  keep: Array<T>;
  newList: Array<T>;
  oldList: Array<T>;
  set(newList: Array<T>, oldList: Array<T>) {
    this.newList = newList;
    this.oldList = oldList;
  }
  calculate() {
    const { waitHover, waitLeave, keep  } = queryHoverData(this.newList, this.oldList);
    this.waitHover = waitHover;
    this.waitLeave = waitLeave;
    this.keep = keep;
  }
  callHover(callback: (element: T, index: number) =>  void) {
    quicklyForEach(this.waitHover, callback);
  }
  callLeave(callback: (element: T, index: number) =>  void) {
    quicklyForEach(this.waitLeave, callback);
  }
  callKeep(callback: (element: T, index: number) =>  void) {
    quicklyForEach(this.keep, callback);
  }
}
