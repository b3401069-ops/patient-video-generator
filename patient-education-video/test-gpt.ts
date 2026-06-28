import 'dotenv/config';
import { analyzeTextWithGPT } from './src/utils/gptTextAnalyzer';

const testText = `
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
定期檢查，早期發現，早期治療
`;

async function main() {
  console.log('🤖 GPT 文本分析測試');
  console.log('='.repeat(50));

  // 檢查 API Key
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ 請設定 OPENAI_API_KEY 環境變數');
    console.log('');
    console.log('設定方式:');
    console.log('  export OPENAI_API_KEY="sk-your-api-key-here"');
    console.log('');
    console.log('然後重新執行此腳本:');
    console.log('  npx ts-node test-gpt.ts');
    process.exit(1);
  }

  console.log('📝 輸入文本:');
  console.log(testText);
  console.log('='.repeat(50));

  try {
    console.log('⏳ 正在呼叫 GPT 分析...');
    const startTime = Date.now();

    const scenes = await analyzeTextWithGPT(testText);

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(1);

    console.log('');
    console.log('✅ GPT 分析完成！');
    console.log(`⏱️ 耗時: ${duration} 秒`);
    console.log(`📊 場景數量: ${scenes.length}`);
    console.log('='.repeat(50));

    // 顯示每個場景的詳細資訊
    scenes.forEach((scene, i) => {
      console.log(`\n🎬 場景 ${i + 1}: ${scene.type.toUpperCase()}`);
      console.log(`   標題: ${scene.title}`);
      console.log(`   時長: ${scene.duration} 幀 (${(scene.duration / 30).toFixed(1)} 秒)`);

      if (scene.narration) {
        console.log(`   旁白: ${scene.narration.substring(0, 80)}...`);
      }

      if (scene.imagePrompt) {
        console.log(`   圖像提示: ${scene.imagePrompt.substring(0, 60)}...`);
      }

      if (scene.type === 'content' && scene.points) {
        console.log(`   要點數量: ${scene.points.length}`);
      }
    });

    // 計算總時長
    const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0);
    console.log('');
    console.log('='.repeat(50));
    console.log(`📊 影片總時長: ${totalDuration} 幀 (${(totalDuration / 30).toFixed(1)} 秒)`);

    // 保存結果到檔案
    const fs = require('fs');
    fs.writeFileSync('out/gpt-scenes.json', JSON.stringify(scenes, null, 2));
    console.log('💾 場景資料已保存到: out/gpt-scenes.json');

  } catch (error: any) {
    console.error('');
    console.error('❌ GPT 分析失敗:', error.message);
    console.error('');
    console.error('可能的原因:');
    console.error('  1. API Key 無效或已過期');
    console.error('  2. 網路連線問題');
    console.error('  3. OpenAI 服務暫時不可用');
    console.error('  4. API 配額已用完');
  }
}

main();
