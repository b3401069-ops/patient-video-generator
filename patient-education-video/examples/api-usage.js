const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001';

async function generateVideo() {
  try {
    console.log('測試影片生成 API...');

    // 1. 健康檢查
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log('健康檢查:', healthResponse.data);

    // 2. 生成影片
    const text = `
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

記住這些要點
糖尿病可防可控，關鍵在於堅持健康生活方式
    `.trim();

    const generateResponse = await axios.post(`${API_BASE_URL}/api/generate`, {
      text,
      options: {
        generateImages: false,
        generateAudio: false,
      },
    });

    console.log('生成回應:', generateResponse.data);

    // 3. 等待一段時間後檢查狀態
    console.log('等待影片生成...');
    await new Promise(resolve => setTimeout(resolve, 5000));

    // 4. 取得場景資料
    const scenesResponse = await axios.get(`${API_BASE_URL}/api/scenes/demo`);
    console.log('場景資料:', scenesResponse.data);

    console.log('API 測試完成！');

  } catch (error) {
    console.error('API 測試失敗:', error.message);
    if (error.response) {
      console.error('錯誤詳情:', error.response.data);
    }
  }
}

// 執行測試
generateVideo();