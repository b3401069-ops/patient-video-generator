import 'dotenv/config';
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

console.log('🏥 測試影片生成系統...');
console.log('📝 輸入文本:');
console.log(testText);

// 檢查是否設定 OPENAI_API_KEY
const useGPT = !!process.env.OPENAI_API_KEY;

if (useGPT) {
  console.log('🤖 偵測到 OPENAI_API_KEY，將使用 GPT 進行智慧分析');
} else {
  console.log('📏 未設定 OPENAI_API_KEY，使用規則分析（設定後可啟用 GPT）');
}

generatePatientEducationVideo({
  text: testText,
  outputPath: 'out/test-video.mp4',
  generateImages: false, // 測試時停用圖像生成
  generateAudio: false, // 測試時停用音訊生成
  useGPT,
})
  .then(() => {
    console.log('✅ 測試完成！');
  })
  .catch((error) => {
    console.error('❌ 測試失敗:', error);
  });
