export const applyGrayHeaderTag = (content) => {
  let result = content;
  result = content.replace(new RegExp('(<h\\d[\\s\\S]*?>)([\\S]*?)([\\s]{1,}<a[\\s\\S]*?>[\\s\\S]*?<\\/a><\\/h\\d>)', 'gi'), (match, p1, p2, p3) => {
    // console.log(p1 + changeHeader(p2) + p3);
    return p1 + changeHeader(p2) + p3;
  })
  return result;
}

const changeHeader = (str) => {
  const titles = str.split('.');
  // 没有[.] 符号分割的元素不处理, 一般是h1标题不处理，而xxx.xxx 就需要置灰前一个
  if (titles.length === 1) {
    return titles[0];
  }
  const target = titles[titles.length - 1];
  const gray = titles.slice(0, titles.length - 1).join('.')
  return `<span style="color: #a3a3a3">${gray}.</span>${target}`;
};