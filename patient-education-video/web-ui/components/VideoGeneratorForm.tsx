"use client";

import { useState } from "react";

interface FormData {
  title: string;
  content: string;
  style: string;
  voice: string;
  musicVolume: number;
  subtitleStyle: string;
  theme: string;
}

interface VideoGeneratorFormProps {
  formData: FormData;
  setFormData: (data: FormData) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const styles = [
  { id: "medical", name: "醫療專業", description: "適合醫院和診所" },
  { id: "cartoon", name: "友善卡通", description: "適合兒童衛教" },
  { id: "realistic", name: "寫實風格", description: "適合專業培訓" },
  { id: "infographic", name: "資訊圖表", description: "適合健康講座" },
  { id: "minimalist", name: "極簡風格", description: "適合簡潔展示" },
];

const voices = [
  { id: "nova", name: "Nova (女聲)", description: "清晰友善" },
  { id: "alloy", name: "Alloy (中性)", description: "通用場景" },
  { id: "echo", name: "Echo (男聲)", description: "專業講解" },
  { id: "fable", name: "Fable (英式)", description: "國際化" },
  { id: "onyx", name: "Onyx (低沉)", description: "權威專業" },
  { id: "shimmer", name: "Shimmer (柔和)", description: "溫馨關懷" },
];

const themes = [
  { id: "medical-professional", name: "醫療專業", color: "#1a5276" },
  { id: "friendly-cartoon", name: "友善卡通", color: "#27ae60" },
  { id: "modern-minimal", name: "現代極簡", color: "#2c3e50" },
  { id: "warm-caring", name: "溫暖關懷", color: "#8e44ad" },
  { id: "energetic-fresh", name: "活力清新", color: "#e67e22" },
];

const subtitleStyles = [
  { id: "default", name: "預設樣式" },
  { id: "medical", name: "醫療風格" },
  { id: "cartoon", name: "卡通風格" },
  { id: "minimal", name: "極簡風格" },
  { id: "modern", name: "現代風格" },
];

export default function VideoGeneratorForm({
  formData,
  setFormData,
  onGenerate,
  isGenerating,
}: VideoGeneratorFormProps) {
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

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
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        影片設定
      </h3>

      <div className="space-y-6">
        {/* 標題 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            影片標題 *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="例如：糖尿病衛教影片"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          />
        </div>

        {/* 內容 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            衛教內容 *
          </label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder="請輸入衛教內容文本..."
            rows={5}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none"
          />
          <p className="text-xs text-gray-500 mt-1">
            建議 100-500 字，系統會自動分析並生成場景
          </p>
        </div>

        {/* 影片風格 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            影片風格
          </label>
          <div className="grid grid-cols-2 gap-3">
            {styles.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setFormData({ ...formData, style: style.id })}
                className={`p-3 rounded-lg border-2 text-left transition-all ${
                  formData.style === style.id
                    ? "border-primary-500 bg-primary-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="font-medium text-sm">{style.name}</div>
                <div className="text-xs text-gray-500">{style.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 語音選擇 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            語音旁白
          </label>
          <select
            name="voice"
            value={formData.voice}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          >
            {voices.map((voice) => (
              <option key={voice.id} value={voice.id}>
                {voice.name} - {voice.description}
              </option>
            ))}
          </select>
        </div>

        {/* 主題風格 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            主題風格
          </label>
          <div className="flex space-x-3">
            {themes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setFormData({ ...formData, theme: theme.id })}
                className={`flex-1 p-3 rounded-lg border-2 text-center transition-all ${
                  formData.theme === theme.id
                    ? "border-primary-500 bg-primary-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div
                  className="w-6 h-6 rounded-full mx-auto mb-2"
                  style={{ backgroundColor: theme.color }}
                />
                <div className="text-xs font-medium">{theme.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 背景音樂 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            背景音樂音量
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              name="musicVolume"
              min="0"
              max="1"
              step="0.05"
              value={formData.musicVolume}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  musicVolume: parseFloat(e.target.value),
                })
              }
              className="flex-1"
            />
            <span className="text-sm text-gray-600 w-12">
              {Math.round(formData.musicVolume * 100)}%
            </span>
          </div>
        </div>

        {/* 字幕樣式 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            字幕樣式
          </label>
          <select
            name="subtitleStyle"
            value={formData.subtitleStyle}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          >
            {subtitleStyles.map((style) => (
              <option key={style.id} value={style.id}>
                {style.name}
              </option>
            ))}
          </select>
        </div>

        {/* 生成按鈕 */}
        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating || !formData.title || !formData.content}
          className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-all ${
            isGenerating || !formData.title || !formData.content
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-primary-600 hover:bg-primary-700 shadow-lg hover:shadow-xl"
          }`}
        >
          {isGenerating ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>生成中...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>生成影片</span>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
