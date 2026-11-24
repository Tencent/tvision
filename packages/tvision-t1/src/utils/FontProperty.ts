import { trim } from './commonUtil';
import { DEFAULT_FONT_FAMILY, DEFAULT_FONT_SIZE } from './constant';

/**
  buildFontStyle("italic small-caps bold 12px/1.5em arial,verdana) =

{
    "fontStyle": "italic",
    "fontWeight": "bold",
    "fontSize": "12px/1.5em",
    "fontVariant": "small-caps",
    "fontFamily": "\"arial\",\"verdana\""
}

 */

export interface TextStyle {
  fontSize?: string; // 字体大小
  fontWeight?: string;
  fontVariant?: string;
  fontFamily?: string; // 字体
  fontStyle?: string;
  color?: string;
}

const THROW_WORDS = ['normal', 'inherit'];
export class FontProperty {
  public fontStyle = '';
  public fontVariant = '';
  public fontWeight = '';
  public fontSize = DEFAULT_FONT_SIZE;
  public fontFamily = DEFAULT_FONT_FAMILY;
  // 把property转成字体字符串
  public toString() {
    return `${this.fontStyle} ${this.fontVariant}${this.fontWeight} ${this.fontSize || ''} ${this.fontFamily}`;
  }
  /**
   * 设置字体样式
   * @param fontStyle
   */
  public setFontStyle(fontStyle) {
    if (fontStyle) {
      this.fontStyle = fontStyle;
    }
  }
  public setFontVariant(fontVariant) {
    if (fontVariant) {
      this.fontVariant = fontVariant;
    }
  }
  /**
   * 设置字体大小
   * @param fontSize
   */
  public setFontSize(fontSize) {
    if (!isNaN(fontSize)) {
      this.fontSize = `${fontSize}px`;
    } else {
      this.fontSize = fontSize;
    }
  }
  /**
   * 设置字体
   * @param fontFamily
   */
  public setFontFamily(fontFamily) {
    if (fontFamily) {
      this.fontFamily = fontFamily;
    }
  }
  public setFontWeight(fontWeight) {
    if (fontWeight) {
      this.fontWeight = fontWeight;
    }
  }
  /**
   * 获取字体大小的数值
   * @returns
   */
  public getFontSizeNum() {
    return parseFloat(this.fontSize);
  }
  /**
   * 通过map批量修改属性
   * @param map
   */
  public setMap(map) {
    if (map) {
      this.setFontStyle(map.fontStyle);
      this.setFontSize(map.fontSize);
      this.setFontWeight(map.fontWeight);
      this.setFontFamily(map.fontFamily);
    }
  }
}
/**
 * 从字符串创建字体属性对象
 * @param fontString
 * @returns
 */
export function buildFontProperty(fontString) {
  if (typeof fontString === 'string') {
    return handleFontFamily(fontString);
  }
  return new FontProperty();
}
/**
 * 提取字体
 * @param str
 * @returns
 */
function handleFontFamily(str) {
  let waitHandler: Array<string> = [];
  let fontFamily: Array<string> = [];
  const result = handleSingleQuot(str);
  fontFamily = result.fontFamily;
  result.waitHandler.forEach((text) => {
    const r = handleDoubleQuot(text);
    fontFamily = fontFamily.concat(r.fontFamily);
    waitHandler = waitHandler.concat(r.waitHandler);
  });
  let strArray = removeCommaAndSpace(waitHandler);
  removeThrowWorld(strArray);
  const fontSize = takeFontSize(strArray);
  const fontWeight = takeFontWeight(strArray);
  const fontStyle = takeFontStyle(strArray);
  const fontVariant = takeFontVariant(strArray);
  const fontObj = new FontProperty();
  fontObj.fontSize = fontSize ? fontSize : fontObj.fontSize;
  fontObj.fontWeight = fontWeight ? fontWeight : fontObj.fontWeight;
  fontObj.fontStyle = fontStyle ? fontStyle : fontObj.fontStyle;
  fontObj.fontVariant = fontVariant ? fontVariant : fontObj.fontVariant;
  strArray = strArray.concat(fontFamily);
  let family = '';
  if (strArray.length > 1) {
    family = `"${strArray.join('","')}"`;
  } else if (strArray.length === 1) {
    family = `"${strArray[0]}"`;
  }
  if (family) {
    fontObj.fontFamily = family;
  }
  return fontObj;
}

/**
 * 处理单引号
 * @param str
 * @returns
 */
function handleSingleQuot(str) {
  // 处理单引号
  return handleQuot(str, '\'');
}
/**
 * 处理逗号和空格
 * @param strArray
 * @returns
 */
function removeCommaAndSpace(strArray) {
  if (!strArray) {
    return strArray;
  }
  // 根据空格和逗号split字符串
  const commaSplit: Array<string> = [];
  strArray.forEach((str) => {
    if (str) {
      const tmp = str.split(',');
      if (tmp) {
        tmp.forEach((item) => {
          const newStr = trim(item);
          if (newStr.length > 0 && newStr !== ',') {
            commaSplit.push(newStr);
          }
        });
      }
    }
  });

  let spaceSplit: Array<string> = [];
  if (commaSplit[0]) {
    spaceSplit = spaceSplit.concat(commaSplit[0].split(' '));
    commaSplit.shift();
  }
  let result: Array<string> = [];
  spaceSplit.forEach((str) => {
    const text = trim(str);
    if (text.length > 0) {
      result.push(text);
    }
  });
  result = result.concat(commaSplit);
  return result;
}
/**
 * 处理双引号
 * @param str
 * @returns
 */
function handleDoubleQuot(str) {
  // 双引号
  return handleQuot(str, '"');
}
/**
 * 处理引号
 * @param str
 * @param quot
 * @returns
 */
function handleQuot(str, quot) {
  const fontFamily: Array<string> = [];
  const waitHandler: Array<string> = [];
  let begin = -1;
  let end = -1;
  if (typeof str === 'string') {
    begin = str.indexOf(quot);
    while (begin >= 0) {
      if (begin > end) {
        const partOne = str.substring(end, begin);
        if (partOne.length > 0) {
          waitHandler.push(partOne);
        }
        end = str.indexOf(quot, begin + 1);
        if (end > begin) {
          const partTwo = str.substring(begin + 1, end);
          if (partTwo.length > 0) {
            fontFamily.push(partTwo);
          }
          begin = str.indexOf(quot, end + 1);
        } else {
          break;
        }
      }
    }
    if (end >= -1) {
      if (begin < 0) {
        const part = str.substring(end + 1, str.length);
        if (part.length > 0) {
          waitHandler.push(part);
        }
      }
    }
  }
  return {
    fontFamily,
    waitHandler,
  };
}
/**
 * 判断尺寸是否是像素
 * @param str
 * @returns
 */
function isPixel(str) {
  if (str.length > 2) {
    if (/^([0-9]+px)$/.test(str)) {
      return true;
    }
    if (str.indexOf('/') >= 0) {
      const array = str.split('/');
      if (array.length === 2) {
        if ((isPx(array[0]) || isRem(array[0])) && (isPx(array[1]) || isRem(array[1]))) {
          return true;
        }
      }
    }
  }
  return false;
}
/**
 * 像素
 * @param str
 * @returns
 */
function isPx(str) {
  if (str) {
    if (/^([0-9]+px)$/.test(str)) {
      return true;
    }
  }
}

function isRem(str) {
  if (str) {
    if (/^((([0-9]+)|([0-9]+.[0-9]+))(rem)|(em))$/.test(str)) {
      return true;
    }
  }
}

function isFontWeight(str) {
  if (!(typeof str === 'string')) {
    return false;
  }
  if (str === 'bold' || str === 'lighter') {
    return true;
  }

  if (/^[1-9]00$/.test(str)) {
    return true;
  }
}

function isFontStyle(str) {
  if (str === 'italic' || str === 'oblique') {
    return true;
  }
}

function isFontVariant(str) {
  if (str === 'small-caps') {
    return true;
  }
}

function isFontSize(str) {
  const type = typeof str;
  if (type !== 'string') {
    return false;
  }
  if (
    str === 'XX-small'
    || str === 'X-small'
    || str === 'small'
    || str === 'medium'
    || str === 'large'
    || str === 'X-large'
    || str === 'XX-large'
    || str === 'large'
    || str === 'smaller'
  ) {
    return true;
  }
  return isPixel(str) || isPercent(str);
}
/**
 * 判断百分比
 * @param str
 * @returns
 */
function isPercent(str) {
  if (typeof str === 'string') {
    return /^[0-9]+%$/.test(str);
  }
}
function takeFontVariant(strArray) {
  let last = null;
  if (strArray) {
    for (let i = strArray.length - 1; i >= 0; i--) {
      const str = strArray[i];
      if (isFontVariant(str)) {
        strArray.splice(i, 1);
        last = str;
      }
    }
  }
  return last;
}

function takeFontSize(strArray) {
  let last = '12px';
  if (strArray) {
    for (let i = strArray.length - 1; i >= 0; i--) {
      const str = strArray[i];
      if (isPixel(str) || isFontSize(str)) {
        strArray.splice(i, 1);
        last = str;
      }
    }
  }
  return last;
}

function takeFontWeight(strArray) {
  let last;
  if (strArray) {
    for (let i = strArray.length - 1; i >= 0; i--) {
      const str = strArray[i];
      if (isFontWeight(str)) {
        strArray.splice(i, 1);
        last = str;
      }
    }
  }
  return last;
}

function takeFontStyle(strArray) {
  let last;
  if (strArray) {
    for (let i = strArray.length - 1; i >= 0; i--) {
      const str = strArray[i];
      if (isFontStyle(str)) {
        strArray.splice(i, 1);
        last = str;
      }
    }
  }
  return last;
}

function removeThrowWorld(strArray) {
  if (strArray) {
    for (let i = strArray.length - 1; i >= 0; i--) {
      const str = strArray[i];
      for (let j = 0; j < THROW_WORDS.length; j++) {
        if (str === THROW_WORDS[j]) {
          strArray.splice(i, 1);
          j = THROW_WORDS.length;
        }
      }
    }
  }
}
