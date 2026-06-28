import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "病人衛教影片生成器",
  description: "使用 AI 自動生成專業的病人衛教影片",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <header className="bg-white shadow-sm border-b border-blue-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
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
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    病人衛教影片生成器
                  </h1>
                  <p className="text-sm text-gray-500">
                    AI 驅動的專業衛教影片製作工具
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <a
                  href="#features"
                  className="text-gray-600 hover:text-primary-600 transition-colors"
                >
                  功能特色
                </a>
                <a
                  href="#templates"
                  className="text-gray-600 hover:text-primary-600 transition-colors"
                >
                  預設模板
                </a>
                <a
                  href="#help"
                  className="text-gray-600 hover:text-primary-600 transition-colors"
                >
                  使用說明
                </a>
              </div>
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="bg-white border-t border-gray-200 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center text-gray-500 text-sm">
              <p>© 2024 病人衛教影片生成器 - 使用 AI 技術自動生成專業衛教影片</p>
              <p className="mt-2">
                Powered by GPT-5.5, image-02, TTS-1-HD, and Remotion
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
