"use client";

import { useState } from "react";
import VideoGeneratorForm from "@/components/VideoGeneratorForm";
import TemplateSelector from "@/components/TemplateSelector";
import PreviewPanel from "@/components/PreviewPanel";

export default function Home() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    style: "medical",
    voice: "nova",
    musicVolume: 0.25,
    subtitleStyle: "default",
    theme: "medical-professional",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    // 這裡可以根據模板自動填充表單
    const templates: Record<string, any> = {
      "diabetes-basic": {
        title: "糖尿病衛教影片",
        content:
          "糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。",
        style: "medical",
        voice: "nova",
      },
      "hypertension-basic": {
        title: "高血壓衛教影片",
        content:
          "高血壓是指血壓持續升高，超過正常範圍。長期高血壓會損害心臟、大腦、腎臟等器官。控制高血壓的方法包括按時服藥、低鹽飲食、適量運動、定期監測血壓。",
        style: "medical",
        voice: "nova",
      },
    };

    if (templates[templateId]) {
      setFormData((prev) => ({ ...prev, ...templates[templateId] }));
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    // 這裡會調用後端 API
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedVideo("/output/demo-video.mp4");
    }, 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          輕鬆製作專業的病人衛教影片
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          使用 AI 技術，自動生成帶有語音旁白、背景音樂、字幕和動畫效果的專業衛教影片
        </p>
      </div>

      {/* Features Section */}
      <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-white rounded-xl shadow-md p-6 border border-blue-100">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <svg
              className="w-6 h-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">AI 語音旁白</h3>
          <p className="text-gray-600 text-sm">
            使用 OpenAI TTS-1-HD 生成專業語音，支援 6 種語音選擇，自動優化文本
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-green-100">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <svg
              className="w-6 h-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">背景音樂</h3>
          <p className="text-gray-600 text-sm">
            8 種風格音樂自動匹配，可調整音量，自動淡入淡出效果
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-purple-100">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <svg
              className="w-6 h-6 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">智能字幕</h3>
          <p className="text-gray-600 text-sm">
            5 種字幕樣式，自動生成 SRT/VTT 格式，支援多行字幕
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Template Selector */}
        <div className="lg:col-span-1">
          <TemplateSelector
            selectedTemplate={selectedTemplate}
            onSelect={handleTemplateSelect}
          />
        </div>

        {/* Form */}
        <div className="lg:col-span-1">
          <VideoGeneratorForm
            formData={formData}
            setFormData={setFormData}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
          />
        </div>

        {/* Preview */}
        <div className="lg:col-span-1">
          <PreviewPanel
            formData={formData}
            generatedVideo={generatedVideo}
          />
        </div>
      </div>
    </div>
  );
}
