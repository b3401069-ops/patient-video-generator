const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

// 生成 UUID 的簡單函數
function uuidv4() {
  return crypto.randomUUID();
}

const app = express();
const PORT = process.env.PORT || 3001;

// 中間件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 靜態檔案服務
app.use('/output', express.static(path.join(__dirname, 'output')));

// 確保輸出目錄存在
const outputDir = path.join(__dirname, 'output');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 模擬模板數據
const templates = {
  'diabetes-basic': {
    id: 'diabetes-basic',
    name: '糖尿病基礎衛教',
    content: '糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。',
    style: 'medical',
    voice: 'nova',
    duration: 60,
  },
  'hypertension-basic': {
    id: 'hypertension-basic',
    name: '高血壓基礎衛教',
    content: '高血壓是指血壓持續升高，超過正常範圍。長期高血壓會損害心臟、大腦、腎臟等器官。控制高血壓的方法包括按時服藥、低鹽飲食、適量運動、定期監測血壓。',
    style: 'medical',
    voice: 'nova',
    duration: 60,
  },
};

// 存儲任務狀態
const tasks = new Map();

// API 路由

// 獲取所有模板
app.get('/api/templates', (req, res) => {
  res.json({
    success: true,
    data: Object.values(templates),
  });
});

// 獲取單個模板
app.get('/api/templates/:id', (req, res) => {
  const template = templates[req.params.id];
  if (template) {
    res.json({ success: true, data: template });
  } else {
    res.status(404).json({ success: false, error: '模板不存在' });
  }
});

// 生成影片
app.post('/api/generate', (req, res) => {
  const { title, content, style, voice, musicVolume, subtitleStyle, theme } = req.body;

  if (!title || !content) {
    return res.status(400).json({
      success: false,
      error: '標題和內容為必填欄位',
    });
  }

  const taskId = uuidv4();
  const task = {
    id: taskId,
    status: 'processing',
    progress: 0,
    title,
    content,
    style,
    voice,
    musicVolume,
    subtitleStyle,
    theme,
    createdAt: new Date().toISOString(),
    videoUrl: null,
  };

  tasks.set(taskId, task);

  // 模擬影片生成過程
  simulateVideoGeneration(taskId);

  res.json({
    success: true,
    data: {
      taskId,
      message: '影片生成任務已建立',
    },
  });
});

// 獲取任務狀態
app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.get(req.params.id);
  if (task) {
    res.json({ success: true, data: task });
  } else {
    res.status(404).json({ success: false, error: '任務不存在' });
  }
});

// 獲取所有任務
app.get('/api/tasks', (req, res) => {
  const allTasks = Array.from(tasks.values());
  res.json({ success: true, data: allTasks });
});

// 模擬影片生成過程
function simulateVideoGeneration(taskId) {
  const task = tasks.get(taskId);
  if (!task) return;

  const steps = [
    { progress: 10, message: '分析文本中...' },
    { progress: 25, message: '生成圖像中...' },
    { progress: 40, message: '生成語音中...' },
    { progress: 55, message: '生成背景音樂中...' },
    { progress: 70, message: '生成字幕中...' },
    { progress: 85, message: '渲染影片中...' },
    { progress: 100, message: '完成！' },
  ];

  let currentStep = 0;

  const interval = setInterval(() => {
    if (currentStep >= steps.length) {
      clearInterval(interval);
      task.status = 'completed';
      task.videoUrl = `/output/${taskId}.mp4`;
      tasks.set(taskId, task);
      return;
    }

    task.progress = steps[currentStep].progress;
    task.message = steps[currentStep].message;
    tasks.set(taskId, task);
    currentStep++;
  }, 1000);
}

// 健康檢查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 啟動服務器
app.listen(PORT, () => {
  console.log(`🚀 API 服務器運行在 http://localhost:${PORT}`);
  console.log(`📋 健康檢查: http://localhost:${PORT}/api/health`);
  console.log(`📋 模板列表: http://localhost:${PORT}/api/templates`);
});
