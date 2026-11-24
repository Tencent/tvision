/* eslint-disable eqeqeq */
/**
 * 比较两个对象是否相等（浅比较），忽略function
 * @param obj1
 * @param obj2
 * @returns
 */
export function compareObjWithoutFunction(obj1, obj2) {
  if (obj1 === obj2) {
    return true;
  }
  if ((obj1 == null && obj2 != null) || (obj1 != null && obj2 == null)) {
    return false;
  }
  // 需要比较的属性
  let keys: string[] = [];
  if (obj1 != null) {
    // 获取obj1对象的属性名
    keys = Object.keys(obj1);
  }
  if (obj2 != null) {
    const ks = Object.keys(obj2);
    ks.forEach((k) => {
      if (keys.indexOf(k) < 0) {
        // 不存在则添加到数组里
        keys.push(k);
      }
    });
  }
  let notEqual = false;
  keys.find((key) => {
    const value1 = obj1[key];
    const value2 = obj2[key];
    const type1 = typeof value1;
    const type2 = typeof value2;
    // 属性值为function不进行比较
    if (type1 !== 'function' && type2 !== 'function' && value1 !== value2) {
      notEqual = true;
      return true;
    }
    return false;
  });
  return !notEqual;
}
