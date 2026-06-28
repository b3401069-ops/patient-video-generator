import 'dotenv/config';
import { analyzeTextWithGPT } from './src/utils/gptTextAnalyzer';

// 範例衛教文本
const sampleTexts = [
  // 範例 1：高血壓
  `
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
  `,

  // 範例 2：糖尿病
  `
糖尿病患者健康教育

什麼是糖尿病？
血糖持續高於正常水平
常見症狀：多飲、多尿、多食
長期高血糖會損害血管和神經

控制糖尿病的方法
按時服藥或注射胰島素
控制飲食，均衡營養
適量運動，保持體重
定期監測血糖

糖尿病併發症
視網膜病變：可能導致失明
腎臟病變：可能導致腎衰竭
神經病變：手腳麻木疼痛
心血管疾病：增加心臟病風險

記住這些要點
糖尿病可防可控，關鍵在於堅持健康生活方式
  `,

  // 範例 3：兒童口腔健康
  `
兒童口腔健康教育

為什麼要保護牙齒？
牙齒幫助咀嚼食物
健康的牙齒讓笑容更美麗
蛀牙會引起疼痛和感染

如何保護牙齒？
每天刷牙兩次，早晚各一次
使用含氟牙膏
少吃甜食和糖果
定期看牙醫

正確的刷牙方法
選擇軟毛牙刷
刷牙時間至少 2 分鐘
刷牙時要刷到每個角落
使用牙線清潔牙縫

記住這些要點
保護牙齒從小做起，每天刷牙很重要
  `,
];

async function main() {
  console.log('🎬 病人衛教影片 GPT 分析演示');
  console.log('='.repeat(60));

  // 檢查 API Key
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ 請設定 OPENAI_API_KEY 環境變數');
    console.log('');
    console.log('設定方式:');
    console.log('  export OPENAI_API_KEY="sk-your-api-key-here"');
    console.log('');
    console.log('然後重新執行此腳本:');
    console.log('  npx ts-node demo-gpt.ts');
    process.exit(1);
  }

  // 依序分析每個範例
  for (let i = 0; i < sampleTexts.length; i++) {
    const text = sampleTexts[i];
    console.log(`\n📝 範例 ${i + 1}:`);
    console.log('-'.repeat(40));
    console.log(text.trim().substring(0, 100) + '...');
    console.log('-'.repeat(40));

    try {
      console.log('⏳ 正在呼叫 GPT 分析...');
      const startTime = Date.now();

      const scenes = await analyzeTextWithGPT(text);

      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(1);

      console.log('');
      console.log('✅ 分析完成！');
      console.log(`⏱️ 耗時: ${duration} 秒`);
      console.log(`📊 場景數量: ${scenes.length}`);

      // 顯示場景摘要
      console.log('');
      console.log('🎬 場景結構:');
      scenes.forEach((scene, j) => {
        const durationSec = (scene.duration / 30).toFixed(1);
        console.log(`  ${j + 1}. ${scene.type.toUpperCase()} - ${scene.title} (${durationSec}秒)`);
      });

      // 計算總時長
      const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0);
      console.log('');
      console.log(`📊 影片總時長: ${(totalDuration / 30).toFixed(1)} 秒`);

    } catch (error: any) {
      console.error('');
      console.error('❌ 分析失敗:', error.message);
    }

    // 等待一下避免 API 限制
    if (i < sampleTexts.length - 1) {
      console.log('');
      console.log('⏳ 等待 2 秒...');
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  console.log('');
  console.log('='.repeat(60));
  console.log('🎉 演示完成！');
  console.log('');
  console.log('下一步:');
  console.log('  1. 修改 .env 檔案設定你的 API Key');
  console.log('  2. 執行 npm run test:gpt 測試完整功能');
  console.log('  3. 執行 npm start 啟動 Remotion Studio 預覽');
}

main().catch(console.error);
