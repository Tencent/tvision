import { spawn } from 'child_process';

/**
 * 获取文件 git 最后更新时间
 * @param {string} file
 * @returns {Promise<number>}
 */
export function getGitTimestamp(file) {
  return new Promise((resolve) => {
    // git 不可用（未安装、可执行文件损坏等）时不要让整页构建失败：
    // 返回 NaN，由调用处回退到文件 mtime。
    // 注意除 ENOENT 等少数 errno 外，spawn 是同步抛错的，需要 try/catch
    let child;
    try {
      child = spawn('git', ['log', '-1', '--pretty="%ci"', file]);
    } catch {
      resolve(NaN);
      return;
    }
    let output = '';
    child.stdout.on('data', (d) => {
      output += String(d);
    });
    child.on('close', () => {
      resolve(+new Date(output));
    });
    child.on('error', () => resolve(NaN));
  });
}
