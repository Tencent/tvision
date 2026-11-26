// 缓存
const cache = {};
/**
 * 注册图片
 * @param id
 * @param url
 * @param success
 * @returns
 */
export function registerImage(id, url, success: any = undefined) {
  // 如果已经注册过，不重复注册
  if (cache[id]) {
    success?.(cache[id]);
    return;
  }
  const imgs = new Image();
  // 从url获取image
  imgs.src = url;
  imgs.onload = () => {
    success?.(imgs);
    cache[id] = imgs;
  };
}
