import { isNum, quicklyFindInArray } from './commonUtil';

export default class List<T> {
  public data: Array<T>;
  public constructor(arr: Array<T> = []) {
    this.data = arr;
  }
  /**
   * 插入数据，第二个参数是索引位置，如果第二个参数没有提供，则插入到末尾
   * @param args
   * @returns
   */
  public insert(obj: T, index?: number) {
    if (isNum(index)) {
      return this.data.splice(index, 0, obj);
    }
    return this.data.push(obj);
  }
  public insertBefore(index: number, obj: T) {
    let ind = index;
    if (ind < 0) {
      ind = 0;
    }
    if (index < this.data.length) {
      return this.insert(obj, index);
    }
    return this.data.push(obj);
  }

  public insertAfter(index: number, obj: T) {
    if (index < 0) {
      return this.data.unshift(obj);
    }
    if (index >= this.data.length - 1) {
      return this.data.push(obj);
    }
    return this.insert(obj, index + 1);
  }
  /**
   * 反转数据
   * @returns
   */
  public inverse() {
    const newData = new Array(this.data.length || 0);
    for (let i = 0; i < newData.length; i++) {
      newData[i] = this.data[newData.length - 1 - i];
    }
    this.data = newData;
    return this;
  }
  /**
   * 查找单个符合条件的元素
   * @param fun
   * @returns
   */
  public quicklyFind(fun: (ele: T, index: number) => any) {
    return quicklyFindInArray(this.data, fun);
  }
  /**
   * 连接两个对象的数据
   * @param array
   * @returns
   */
  public concat(array: (Array<any> | List<any>)) {
    let newData = this.data;
    if (array instanceof Array) {
      newData = this.data.concat(array as any);
    } else {
      newData = this.data.concat(array.data);
    }
    this.data = newData;
    return this;
  }
  /**
   * 替换原始数据
   * @param data
   */
  public setData(data: Array<T>) {
    this.data = data;
  }
  /**
   * 移除index位置的元素
   * @param index
   * @returns
   */
  public removeAt(index) {
    return this.data.splice(index, 1);
  }
  // 移除元素
  public remove(element) {
    const index = this.data.indexOf(element);
    if (index > -1) {
      return this.data.splice(index, 1);
    }
  }
  public removeClear(element) {
    const result: any = [];
    let index = this.data.indexOf(element);
    while (index > -1) {
      result.push(this.data.splice(index, 1));
      index = this.data.indexOf(element);
    }
    return result;
  }
  // 清除元素
  public clear() {
    return this.data.splice(0, this.data.length);
  }
  // 复制list对象
  public clone() {
    const list = new List<T>();
    list.data = this.data.concat();
    return list;
  }
  /**
   * 获取元素的索引
   * @param element
   * @param fromindex
   * @returns
   */
  public indexOf(element, fromIndex = undefined) {
    return this.data.indexOf(element, fromIndex);
  }
  /**
   * 获取元素的个数
   * @returns
   */
  public size() {
    return this.data.length;
  }
  public forEach(fun) {
    this.data.forEach(fun);
  }
  /**
   * 获取元素的新数组
   * @returns
   */
  public toArray() {
    return this.data.concat();
  }
  /**
   * 获取index位置的元素
   * @param index
   * @returns
   */
  public get(index) {
    return this.data[index];
  }
  /**
   * 满足条件则移除对象
   * @param booleanFun
   */
  public removeIf(booleanFun: (ele: T, index) => boolean) {
    const ind = quicklyFindInArray(this.data, (ele, index) => {
      const flag = booleanFun(ele, index);
      if (flag) {
        return index;
      }
    });
    if (ind >= 0) {
      this.removeAt(ind);
    }
  }
  public addIfAbsent(ele, booleanFun: (ele: T, index) => boolean) {
    const ind = quicklyFindInArray(this.data, (ele, index) => {
      const flag = booleanFun(ele, index);
      if (flag) {
        return index;
      }
    });
    if (!(ind >= 0)) {
      this.insert(ele);
    }
  }
  /**
   * 判断索引是否有效
   * @param index
   * @returns
   */
  public checkIndex(index) {
    if (index >= 0 && index < this.data.length) {
      return true;
    }
    return false;
  }
  public moveAndInsert(fromIndex: number, toIndex: number)  {
    if (this.checkIndex(fromIndex) &&  this.checkIndex(toIndex)) {
      const temp = this.data[fromIndex];
      if (fromIndex > toIndex) {
        // fromIndex 到 toIndex的元素后移
        for (let i = fromIndex; i > toIndex; i--) {
          this.data[i] = this.data[i - 1];
        }
        this.data[toIndex] = temp;
        return true;
      }
      if (fromIndex < toIndex) {
        // toIndex 到 fromIndex的元素前移
        for (let i = fromIndex; i < toIndex; i++) {
          this.data[i] = this.data[i + 1];
        }
        this.data[toIndex] = temp;
        return true;
      }
      if (fromIndex === toIndex) {
        return true;
      }
    }
    return false;
  }
  public moveToEnd(index: number) {
    return this.moveAndInsert(index, this.size() - 1);
  }
  public swipByIndex(formIndex: number, toIndex: number) {
    if ((formIndex >= 0 && formIndex < this.data.length) &&  (toIndex >= 0 && toIndex < this.data.length)) {
      if (formIndex !== toIndex) {
        const temp = this.data[formIndex];
        this.data[formIndex] = this.data[toIndex];
        this.data[toIndex] = temp;
        return true;
      }
      return true;
    }
    return false;
  }
}
