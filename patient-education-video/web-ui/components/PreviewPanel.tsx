"use client";

import { useState, useEffect } from "react";

interface FormData {
  title: string;
  content: string;
  style: string;
  voice: string;
  musicVolume: number;
  subtitleStyle: string;
  theme: string;
}

interface PreviewPanelProps {
  formData: FormData;
  generatedVideo: string | null;
}

const styleColors: Record<string, string> = {
  medical: "#1a5276",
  cartoon: "#27ae60",
  realistic: "#2c3e50",
  infographic: "#3498db",
  minimalist: "#95a5a6",
};

const themeColors: Record<string, string> = {
  "medical-professional": "#1a5276",
  "friendly-cartoon": "#27ae60",
  "modern-minimal": "#2c3e50",
  "warm-caring": "#8e44ad",
  "energetic-fresh": "#e67e22",
};

export default function PreviewPanel({
  formData,
  generatedVideo,
}: PreviewPanelProps) {
  const [previewScenes, setPreviewScenes] = useState<
    Array<{ title: string; duration: number }>
  >([]);

  useEffect(() => {
    // 模擬場景預覽
    if (formData.content) {
      const scenes = formData.content
        .split(/[。！？]/)
        .filter((s) => s.trim())
        .slice(0, 5)
        .map((text, index) => ({
          title: text.trim().substring(0, 20) + (text.length > 20 ? "..." : ""),
          duration: Math.floor(60 / 5),
        }));
      setPreviewScenes(scenes);
    }
  }, [formData.content]);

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
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
        影片預覽
      </h3>

      {/* 預覽影片區域 */}
      <div className="mb-6">
        <div
          className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden"
          style={{
            backgroundColor: themeColors[formData.theme] || "#1a5276",
          }}
        >
          {generatedVideo ? (
            <video
              src={generatedVideo}
              controls
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
              <svg
                className="w-16 h-16 mb-4 opacity-50"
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
              <p className="text-lg font-medium">
                {formData.title || "預覽區域"}
              </p>
              <p className="text-sm opacity-75 mt-2">
                生成影片後將在此處顯示
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 場景預覽 */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">場景預覽</h4>
        {previewScenes.length > 0 ? (
          <div className="space-y-2">
            {previewScenes.map((scene, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                  style={{
                    backgroundColor:
                      styleColors[formData.style] || "#1a5276",
                  }}
                >
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {scene.title}
                  </div>
                </div>
                <div className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
                  {scene.duration}秒
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <svg
              className="w-12 h-12 mx-auto mb-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">輸入內容後預覽場景</p>
          </div>
        )}
      </div>

      {/* 設定摘要 */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">設定摘要</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-500">風格</div>
            <div className="text-sm font-medium text-gray-900">
              {formData.style}
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-500">語音</div>
            <div className="text-sm font-medium text-gray-900">
              {formData.voice}
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-500">音樂音量</div>
            <div className="text-sm font-medium text-gray-900">
              {Math.round(formData.musicVolume * 100)}%
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-500">字幕</div>
            <div className="text-sm font-medium text-gray-900">
              {formData.subtitleStyle}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
