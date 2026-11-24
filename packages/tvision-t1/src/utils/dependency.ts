const arrayCompare = function (arr1: any, arr2: any): boolean {
  if (arr1 === arr2) {
    return true;
  }
  if (arr1 instanceof Array && arr2 instanceof Array) {
    if (arr1.length === arr2.length) {
      for (let i = 0; i < arr1.length; i++) {
        const v1 = arr1[i];
        const v2 = arr2[i];
        if (v1 !== v2) {
          return false;
        }
      }
      return true;
    }
  }
  return false;
};

interface DependencyItem {
  callback?: (() => void) | void ;
  deps?: any;
}

export class Dependency {
  public map: Record<string, DependencyItem> = {};
  public effect(key: string, fun: (() => void) | (() => (() => void)), deps?: any[]) {
    if (!this.map) {
      this.map = {};
    }
    let oldItem = this.map[key];
    if (!oldItem) {
      oldItem = {};
      this.map[key] = oldItem;
    }
    if (
      !arrayCompare(oldItem.deps, deps)
      || (oldItem.deps === deps && typeof deps === 'undefined')
    ) {
      if (typeof oldItem?.callback === 'function') {
        oldItem.callback();
      }
      if (typeof fun === 'function') {
        const callback = fun();
        oldItem.callback = callback;
      }
      oldItem.deps = deps;
    }
  }
  public clear() {
    if (!this.map) {
      return;
    }
    Object.keys(this.map).forEach((key) => {
      const item = this.map[key];
      if (typeof item?.callback === 'function') {
        item.callback();
      }
    });
    this.map = undefined;
  }
}
