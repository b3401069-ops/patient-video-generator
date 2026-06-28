import { SceneData } from '../types';

/**
 * 分析文本并生成场景数据
 * 这是一个简化的示例，实际应用中需要更复杂的NLP处理
 */
export function analyzeText(text: string): SceneData[] {
  const scenes: SceneData[] = [];
  const lines = text.split('\n').filter(line => line.trim());
  
  // 简单的场景生成逻辑
  // 1. 标题场景（第一行作为标题）
  if (lines.length > 0) {
    scenes.push({
      type: 'title',
      title: lines[0],
      subtitle: lines.length > 1 ? lines[1] : undefined,
      duration: 90, // 3秒
    });
  }
  
  // 2. 内容场景（每3-4个要点一个场景）
  const contentLines = lines.slice(1);
  const pointsPerScene = 3;
  
  for (let i = 0; i < contentLines.length; i += pointsPerScene) {
    const points = contentLines.slice(i, i + pointsPerScene);
    
    if (points.length > 0) {
      // 生成一个有意义的标题
      const sceneTitle = `要点 ${Math.floor(i / pointsPerScene) + 1}`;
      
      scenes.push({
        type: 'content',
        title: sceneTitle,
        points: points,
        duration: 150 + points.length * 30, // 根据要点数量调整时长
      });
    }
  }
  
  // 3. 图表场景（如果文本包含数字数据）
  const hasNumbers = contentLines.some(line => /\d+/.test(line));
  if (hasNumbers) {
    // 这里应该使用更智能的数据提取逻辑
    // 简化示例：使用第一个找到的数字
    const numericValues = contentLines
      .map(line => {
        const match = line.match(/(\d+(\.\d+)?)/);
        return match ? parseFloat(match[1]) : null;
      })
      .filter((val): val is number => val !== null);
    
    if (numericValues.length >= 3) {
      scenes.push({
        type: 'chart',
        title: '相关数据',
        chartData: {
          labels: numericValues.map((_, i) => `数据${i + 1}`),
          values: numericValues,
        },
        duration: 180,
      });
    }
  }
  
  // 4. 结论场景
  if (lines.length > 1) {
    scenes.push({
      type: 'conclusion',
      title: '总结',
      summary: lines[lines.length - 1],
      duration: 120,
    });
  }
  
  return scenes;
}

/**
 * 计算视频总时长（帧数）
 */
export function calculateTotalDuration(scenes: SceneData[]): number {
  return scenes.reduce((total, scene) => total + scene.duration, 0);
}

/**
 * 为场景生成图片提示词（用于AI图像生成）
 */
export function generateImagePrompts(scenes: SceneData[]): string[] {
  return scenes.map(scene => {
    switch (scene.type) {
      case 'title':
        return `健康教育标题卡: ${scene.title}`;
      case 'content':
        return `医学要点图解: ${scene.points.join(', ')}`;
      case 'chart':
        return `数据图表: ${scene.title}`;
      case 'conclusion':
        return `健康总结: ${scene.summary}`;
      default:
        return '医学教育背景';
    }
  });
}
