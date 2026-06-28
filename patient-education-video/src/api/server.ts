import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { generatePatientEducationVideo } from '../scripts/generateVideo';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 生成视频
app.post('/api/generate', async (req, res) => {
  try {
    const { text, options = {} } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: '文本不能为空' });
    }
    
    console.log(`收到视频生成请求，文本长度: ${text.length}`);
    
    // 异步生成视频
    const outputPath = `out/video-${Date.now()}.mp4`;
    
    generatePatientEducationVideo({
      text,
      outputPath,
      ...options,
    }).then(() => {
      console.log(`视频生成完成: ${outputPath}`);
    }).catch(error => {
      console.error('视频生成失败:', error);
    });
    
    res.json({
      message: '视频生成已开始',
      outputPath,
      estimatedDuration: Math.ceil(text.length / 10), // 粗略估计
    });
    
  } catch (error) {
    console.error('API错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 获取场景数据
app.get('/api/scenes/:id', (req, res) => {
  const { id } = req.params;
  
  // 这里应该从数据库或文件系统获取场景数据
  // 简化示例：返回模拟数据
  res.json({
    id,
    scenes: [
      {
        type: 'title',
        title: '示例标题',
        duration: 90,
      },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`视频生成API服务器运行在 http://localhost:${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  console.log(`生成视频: POST http://localhost:${PORT}/api/generate`);
});
