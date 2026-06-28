/**
 * 免費驗證腳本（路線 A）
 *
 * 目的：在「不需要任何 API 金鑰、不連網生圖」的情況下，
 * 驗證整條 Remotion 渲染管線（文本分析 → 場景 → 渲染成 MP4）能跑通。
 *
 * - 圖像生成器強制使用 mock（佔位圖，不呼叫 OpenAI）
 * - 使用規則分析（不呼叫 GPT）
 * - 不生成音訊
 *
 * 執行： npm run test:free
 * 輸出： out/test-free.mp4
 */

// 必須在載入 generateVideo 之前就設定，確保 createImageGenerator() 走 mock
process.env.IMAGE_GENERATOR = 'mock';
process.env.AUDIO_GENERATOR = 'mock';

import { generatePatientEducationVideo } from './src/scripts/generateVideo';

const testText = `
高血壓患者健康教育

什麼是高血壓？
血壓持續高於 140/90 mmHg
常見症狀：頭痛、頭暈、心悸
長期高血壓會損害心臟、大腦、腎臟

如何控制高血壓？
按時服藥，不擅自停藥
低鹽飲食，每日 < 6 克
適量運動，每週 150 分鐘
定期監測血壓

記住這些要點
高血壓可防可控，關鍵在於堅持健康生活方式
`;

console.log('🆓 免費驗證模式（mock 圖 + 規則分析，無需金鑰）');
console.log('   渲染管線：文本分析 → 場景 → Remotion → MP4');
console.log('');

generatePatientEducationVideo({
  text: testText,
  outputPath: 'out/test-free.mp4',
  generateImages: true, // 走 mock 佔位圖，驗證圖片場景渲染路徑
  generateAudio: true,
  useGPT: false, // 規則分析，不呼叫 GPT
})
  .then(() => {
    console.log('');
    console.log('✅ 免費驗證完成！請打開 out/test-free.mp4 確認影片。');
    console.log('   若成功 = 1+2+3 的修改在你機器上渲染正常。');
    console.log('   要真 AI 生圖，再依 README 走路線 B（OpenAI API Key + gpt-image-1）。');
  })
  .catch((error) => {
    console.error('');
    console.error('❌ 免費驗證失敗:', error);
    process.exit(1);
  });
