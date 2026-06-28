/**
 * 預設模板系統
 *
 * 提供常用的病人衛教影片模板
 */

// ============================================================
// 類型定義
// ============================================================

interface VideoTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  title: string;
  content: string;
  style: string;
  voice: string;
  duration: number;
  scenes: Array<{
    type: string;
    title: string;
    content: string;
  }>;
}

// ============================================================
// 預設模板庫
// ============================================================

const VIDEO_TEMPLATES: VideoTemplate[] = [
  // 糖尿病系列
  {
    id: 'diabetes-basic',
    name: '糖尿病基礎衛教',
    description: '糖尿病基本知識、類型、症狀和控制方法',
    category: '糖尿病',
    title: '糖尿病衛教影片',
    content: '糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。',
    style: 'medical',
    voice: 'nova',
    duration: 60,
    scenes: [
      { type: 'title', title: '糖尿病衛教', content: '了解糖尿病，守護健康' },
      { type: 'content', title: '什麼是糖尿病？', content: '糖尿病是一種代謝疾病，血糖持續偏高' },
      { type: 'content', title: '糖尿病類型', content: '第一型：先天缺乏胰島素；第二型：後天胰島素阻抗' },
      { type: 'content', title: '控制方法', content: '飲食控制、規律運動、按時服藥、定期監測' },
      { type: 'conclusion', title: '記住要點', content: '糖尿病可防可控，關鍵在於堅持健康生活方式' },
    ],
  },
  {
    id: 'diabetes-insulin',
    name: '胰島素注射指導',
    description: '胰島素注射方法、部位選擇、注意事項',
    category: '糖尿病',
    title: '胰島素注射指導影片',
    content: '胰島素注射是糖尿病治療的重要方法。正確的注射技術可以確保藥物吸收效果，減少併發症。注射部位包括腹部、大腿外側、上臂外側和臀部。每次注射應輪換部位，避免同一部位重複注射。',
    style: 'medical',
    voice: 'nova',
    duration: 90,
    scenes: [
      { type: 'title', title: '胰島素注射指導', content: '正確注射，有效控制血糖' },
      { type: 'content', title: '為什麼要注射胰島素？', content: '補充體內不足的胰島素，幫助控制血糖' },
      { type: 'content', title: '注射部位選擇', content: '腹部、大腿、上臂、臀部，輪換使用' },
      { type: 'content', title: '注射步驟', content: '消毒、捏皮、45-90度進針、停留10秒' },
      { type: 'content', title: '注意事項', content: '避免重複部位、檢查注射技術、定期更換針頭' },
      { type: 'conclusion', title: '總結', content: '正確注射技術是血糖控制的關鍵' },
    ],
  },
  {
    id: 'diabetes-diet',
    name: '糖尿病飲食指導',
    description: '糖尿病患者飲食原則、食物選擇、餐盤方法',
    category: '糖尿病',
    title: '糖尿病飲食指導影片',
    content: '飲食控制是糖尿病管理的基礎。糖尿病患者應遵循均衡飲食原則，控制總熱量攝取，選擇低升糖指數食物，定時定量進餐。餐盤方法：1/2蔬菜、1/4蛋白質、1/4全穀類。',
    style: 'medical',
    voice: 'nova',
    duration: 75,
    scenes: [
      { type: 'title', title: '糖尿病飲食指導', content: '吃出健康，控制血糖' },
      { type: 'content', title: '飲食原則', content: '均衡飲食、控制熱量、定時定量' },
      { type: 'content', title: '食物選擇', content: '多蔬菜、適量蛋白質、少精緻澱粉' },
      { type: 'content', title: '餐盤方法', content: '1/2蔬菜、1/4蛋白質、1/4全穀類' },
      { type: 'content', title: '避免食物', content: '含糖飲料、甜食、油炸食物' },
      { type: 'conclusion', title: '總結', content: '健康飲食是血糖控制的基礎' },
    ],
  },

  // 高血壓系列
  {
    id: 'hypertension-basic',
    name: '高血壓基礎衛教',
    description: '高血壓基本知識、症狀、併發症、控制方法',
    category: '高血壓',
    title: '高血壓衛教影片',
    content: '高血壓是指血壓持續升高，超過正常範圍。長期高血壓會損害心臟、大腦、腎臟等器官。控制高血壓的方法包括按時服藥、低鹽飲食、適量運動、定期監測血壓。',
    style: 'medical',
    voice: 'nova',
    duration: 60,
    scenes: [
      { type: 'title', title: '高血壓衛教', content: '了解高血壓，守護心血管健康' },
      { type: 'content', title: '什麼是高血壓？', content: '血壓持續高於 140/90 mmHg' },
      { type: 'content', title: '高血壓的影響', content: '損害心臟、大腦、腎臟、眼睛' },
      { type: 'content', title: '控制方法', content: '按時服藥、低鹽飲食、適量運動、定期監測' },
      { type: 'conclusion', title: '記住要點', content: '高血壓可防可控，關鍵在於堅持' },
    ],
  },
  {
    id: 'hypertension-medication',
    name: '高血壓用藥指導',
    description: '高血壓藥物種類、服藥注意事項、副作用處理',
    category: '高血壓',
    title: '高血壓用藥指導影片',
    content: '高血壓藥物是控制血壓的重要工具。常見藥物包括利尿劑、乙型阻斷劑、鈣離子阻斷劑、ACE抑制劑等。服藥應遵醫囑，不可自行調整劑量或停藥。',
    style: 'medical',
    voice: 'echo',
    duration: 90,
    scenes: [
      { type: 'title', title: '高血壓用藥指導', content: '正確用藥，穩定血壓' },
      { type: 'content', title: '為什麼要服藥？', content: '藥物幫助控制血壓，減少併發症風險' },
      { type: 'content', title: '常見藥物種類', content: '利尿劑、乙型阻斷劑、鈣離子阻斷劑等' },
      { type: 'content', title: '服藥注意事項', content: '遵醫囑、不自行停藥、注意副作用' },
      { type: 'content', title: '副作用處理', content: '頭暈、咳嗽、水腫等，及時就醫' },
      { type: 'conclusion', title: '總結', content: '正確用藥是血壓控制的關鍵' },
    ],
  },

  // 心臟病系列
  {
    id: 'heart-disease-basic',
    name: '心臟病基礎衛教',
    description: '心臟病基本知識、症狀、預防方法',
    category: '心臟病',
    title: '心臟病衛教影片',
    content: '心臟病是心血管疾病的統稱，包括冠心病、心肌梗塞、心律不整等。預防心臟病的方法包括健康飲食、規律運動、戒菸限酒、控制體重、定期檢查。',
    style: 'medical',
    voice: 'nova',
    duration: 75,
    scenes: [
      { type: 'title', title: '心臟病衛教', content: '了解心臟病，守護心臟健康' },
      { type: 'content', title: '什麼是心臟病？', content: '心血管疾病的統稱，影響心臟功能' },
      { type: 'content', title: '常見症狀', content: '胸痛、呼吸困難、心悸、頭暈' },
      { type: 'content', title: '預防方法', content: '健康飲食、規律運動、戒菸限酒、控制體重' },
      { type: 'content', title: '定期檢查', content: '血壓、血脂、血糖、心電圖' },
      { type: 'conclusion', title: '總結', content: '預防勝於治療，定期檢查很重要' },
    ],
  },

  // 通用模板
  {
    id: 'general-exercise',
    name: '運動健康指導',
    description: '運動處方、運動類型、注意事項',
    category: '通用',
    title: '運動健康指導影片',
    content: '適量運動對健康非常重要。建議每週至少150分鐘中等強度運動，或75分鐘高強度運動。運動類型包括有氧運動、肌力訓練、柔軟度訓練。',
    style: 'friendly',
    voice: 'nova',
    duration: 60,
    scenes: [
      { type: 'title', title: '運動健康指導', content: '動出健康，活力滿分' },
      { type: 'content', title: '運動好處', content: '控制體重、改善心肺功能、增強免疫力' },
      { type: 'content', title: '運動建議', content: '每週150分鐘中等強度運動' },
      { type: 'content', title: '運動類型', content: '有氧運動、肌力訓練、柔軟度訓練' },
      { type: 'content', title: '注意事項', content: '熱身、循序漸進、適時休息' },
      { type: 'conclusion', title: '總結', content: '規律運動是健康的基礎' },
    ],
  },
  {
    id: 'general-mental-health',
    name: '心理健康衛教',
    description: '壓力管理、情緒調適、心理健康',
    category: '通用',
    title: '心理健康衛教影片',
    content: '心理健康和身體健康一樣重要。壓力是現代人常見的問題，學會壓力管理和情緒調適對身心健康很重要。保持良好作息、適度運動、社交互動有助於心理健康。',
    style: 'friendly',
    voice: 'shimmer',
    duration: 60,
    scenes: [
      { type: 'title', title: '心理健康衛教', content: '關心心理健康，快樂生活' },
      { type: 'content', title: '什麼是心理健康？', content: '情緒穩定、適應良好、人際和諧' },
      { type: 'content', title: '壓力管理', content: '識別壓力源、學習放鬆技巧' },
      { type: 'content', title: '情緒調適', content: '接受情緒、表達情緒、尋求支持' },
      { type: 'content', title: '維護方法', content: '良好作息、適度運動、社交互動' },
      { type: 'conclusion', title: '總結', content: '心理健康需要用心經營' },
    ],
  },
];

// ============================================================
// 模板管理器
// ============================================================

export class TemplateManager {
  private templates: VideoTemplate[];

  constructor() {
    this.templates = VIDEO_TEMPLATES;
  }

  /**
   * 獲取所有模板
   */
  getAllTemplates(): VideoTemplate[] {
    return this.templates;
  }

  /**
   * 根據 ID 獲取模板
   */
  getTemplateById(id: string): VideoTemplate | undefined {
    return this.templates.find(t => t.id === id);
  }

  /**
   * 根據分類獲取模板
   */
  getTemplatesByCategory(category: string): VideoTemplate[] {
    return this.templates.filter(t => t.category === category);
  }

  /**
   * 搜索模板
   */
  searchTemplates(keyword: string): VideoTemplate[] {
    const lowerKeyword = keyword.toLowerCase();
    return this.templates.filter(
      t =>
        t.name.toLowerCase().includes(lowerKeyword) ||
        t.description.toLowerCase().includes(lowerKeyword) ||
        t.category.toLowerCase().includes(lowerKeyword)
    );
  }

  /**
   * 列出所有模板
   */
  listTemplates(): void {
    console.log('📋 可用模板:');
    console.log('─'.repeat(60));

    const groupedByCategory: Record<string, VideoTemplate[]> = {};

    this.templates.forEach(template => {
      if (!groupedByCategory[template.category]) {
        groupedByCategory[template.category] = [];
      }
      groupedByCategory[template.category].push(template);
    });

    Object.entries(groupedByCategory).forEach(([category, templates]) => {
      console.log(`\n📁 ${category}:`);
      templates.forEach(template => {
        console.log(`  - ${template.id}: ${template.name}`);
        console.log(`    ${template.description}`);
        console.log(`    風格: ${template.style}, 語音: ${template.voice}, 時長: ${template.duration}秒`);
      });
    });
  }

  /**
   * 獲取所有分類
   */
  getCategories(): string[] {
    return [...new Set(this.templates.map(t => t.category))];
  }

  /**
   * 創建自訂模板
   */
  createCustomTemplate(template: Omit<VideoTemplate, 'id'>): VideoTemplate {
    const id = `custom-${Date.now()}`;
    const newTemplate: VideoTemplate = { ...template, id };
    this.templates.push(newTemplate);
    return newTemplate;
  }
}
