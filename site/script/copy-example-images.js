const fs = require('fs');
const fsEx = require('fs-extra');
const path = require('path');

// 清理public/examples目录

fsEx.removeSync(path.join(__dirname, '../public/examples'));
console.log('清空public/examples目录');

const dirInfo = fs.readdirSync(path.join(__dirname, '../src/pages/tchart/examples'));

const public = path.join(__dirname, '../public');

dirInfo.forEach(item => {
  const location = path.join(__dirname, '../src/pages/tchart/examples', item, 'images');
  const exist = fs.existsSync(location)
  if (exist) {
    if (fs.statSync(location)) { // 目录
      fsEx.copySync(location, `${public}/examples/${item}/images`);
      console.log(`${location} 目录同步完成`);
    }
  } else {
    // console.log(`${location} 目录不存在`);
  }
});