import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

const cdnUrl = (process.env.CDN_URL || '').replace(/\/$/, ''); // cdn url 结尾带斜杠，去掉
const folderName = 'react'; // 部署的目录
/**
 * vite配置
 */
export default defineConfig({
  base: `${cdnUrl}/${cdnUrl ? folderName : ''}`, // 动态base，支持预览页部署
  plugins: [
    react(), // react
  ],
  resolve: {
    // 使用charts的src目录，不用dist
    alias: {
      'tvision-charts': resolve(__dirname, '../tvision-charts/src'),
    },
  },
});
