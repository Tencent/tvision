export function setFunTag<T>(fun: T, flagName: string, value: any): T  {
  if (typeof fun === 'function') {
    fun[flagName] = value;
    return fun;
  }
  return fun;
}

const isDefaultFormatterKey = 'isDefaultFormatterStr';

export function formatterAddDefaultTag<T>(fun: T) {
  return setFunTag(fun, isDefaultFormatterKey, true);
}

export function hasDefaultFormatterTag(fun): boolean {
  return !!fun[isDefaultFormatterKey];
}
