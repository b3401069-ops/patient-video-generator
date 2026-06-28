"use client";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  duration: number;
  style: string;
}

interface TemplateSelectorProps {
  selectedTemplate: string | null;
  onSelect: (templateId: string) => void;
}

const templates: Template[] = [
  {
    id: "diabetes-basic",
    name: "糖尿病基礎衛教",
    description: "糖尿病基本知識、類型、症狀和控制方法",
    category: "糖尿病",
    duration: 60,
    style: "medical",
  },
  {
    id: "diabetes-insulin",
    name: "胰島素注射指導",
    description: "胰島素注射方法、部位選擇、注意事項",
    category: "糖尿病",
    duration: 90,
    style: "medical",
  },
  {
    id: "diabetes-diet",
    name: "糖尿病飲食指導",
    description: "糖尿病患者飲食原則、食物選擇、餐盤方法",
    category: "糖尿病",
    duration: 75,
    style: "medical",
  },
  {
    id: "hypertension-basic",
    name: "高血壓基礎衛教",
    description: "高血壓基本知識、症狀、併發症、控制方法",
    category: "高血壓",
    duration: 60,
    style: "medical",
  },
  {
    id: "hypertension-medication",
    name: "高血壓用藥指導",
    description: "高血壓藥物種類、服藥注意事項、副作用處理",
    category: "高血壓",
    duration: 90,
    style: "medical",
  },
  {
    id: "heart-disease-basic",
    name: "心臟病基礎衛教",
    description: "心臟病基本知識、症狀、預防方法",
    category: "心臟病",
    duration: 75,
    style: "medical",
  },
  {
    id: "general-exercise",
    name: "運動健康指導",
    description: "運動處方、運動類型、注意事項",
    category: "通用",
    duration: 60,
    style: "friendly",
  },
  {
    id: "general-mental-health",
    name: "心理健康衛教",
    description: "壓力管理、情緒調適、心理健康",
    category: "通用",
    duration: 60,
    style: "friendly",
  },
];

const categories = Array.from(new Set(templates.map((t) => t.category)));

export default function TemplateSelector({
  selectedTemplate,
  onSelect,
}: TemplateSelectorProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
        <svg
          className="w-5 h-5 text-primary-600 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
        預設模板
      </h3>

      <div className="space-y-6">
        {categories.map((category) => (
          <div key={category}>
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              {category}
            </h4>
            <div className="space-y-3">
              {templates
                .filter((t) => t.category === category)
                .map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => onSelect(template.id)}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      selectedTemplate === template.id
                        ? "border-primary-500 bg-primary-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium text-gray-900">
                          {template.name}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {template.description}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                          {template.duration}秒
                        </span>
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                          {template.style}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
