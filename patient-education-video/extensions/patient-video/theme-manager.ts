/**
 * 自訂主題管理器
 *
 * 用戶自訂顏色、字體、動畫參數
 */

import fs from 'fs';
import path from 'path';

// ============================================================
// 類型定義
// ============================================================

interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  success: string;
  warning: string;
  error: string;
}

interface ThemeFonts {
  title: string;
  body: string;
  mono: string;
}

interface ThemeAnimations {
  fadeIn: number;
  fadeOut: number;
  slideIn: number;
  scale: number;
  bounce: number;
}

interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
}

interface VideoTheme {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
  fonts: ThemeFonts;
  animations: ThemeAnimations;
  spacing: ThemeSpacing;
  borderRadius: number;
  shadows: boolean;
}

// ============================================================
// 預設主題
// ============================================================

const DEFAULT_THEMES: VideoTheme[] = [
  {
    id: 'medical-professional',
    name: '醫療專業',
    description: '專業醫療風格，適合醫院和診所',
    colors: {
      primary: '#1a5276',
      secondary: '#2980b9',
      accent: '#3498db',
      background: '#f0f8ff',
      surface: '#ffffff',
      text: '#2c3e50',
      textSecondary: '#7f8c8d',
      success: '#27ae60',
      warning: '#f39c12',
      error: '#e74c3c',
    },
    fonts: {
      title: 'Noto Sans TC, sans-serif',
      body: 'Noto Sans TC, sans-serif',
      mono: 'Courier New, monospace',
    },
    animations: {
      fadeIn: 20,
      fadeOut: 15,
      slideIn: 30,
      scale: 25,
      bounce: 20,
    },
    spacing: {
      xs: 8,
      sm: 16,
      md: 24,
      lg: 32,
      xl: 48,
    },
    borderRadius: 12,
    shadows: true,
  },
  {
    id: 'friendly-cartoon',
    name: '友善卡通',
    description: '色彩豐富，適合兒童和社區衛教',
    colors: {
      primary: '#27ae60',
      secondary: '#2ecc71',
      accent: '#f1c40f',
      background: '#ffffff',
      surface: '#f9f9f9',
      text: '#2c3e50',
      textSecondary: '#95a5a6',
      success: '#27ae60',
      warning: '#f39c12',
      error: '#e74c3c',
    },
    fonts: {
      title: 'Noto Sans TC, sans-serif',
      body: 'Noto Sans TC, sans-serif',
      mono: 'Courier New, monospace',
    },
    animations: {
      fadeIn: 15,
      fadeOut: 10,
      slideIn: 20,
      scale: 20,
      bounce: 25,
    },
    spacing: {
      xs: 10,
      sm: 18,
      md: 28,
      lg: 36,
      xl: 52,
    },
    borderRadius: 20,
    shadows: true,
  },
  {
    id: 'modern-minimal',
    name: '現代極簡',
    description: '簡潔現代風格，適合專業簡報',
    colors: {
      primary: '#2c3e50',
      secondary: '#34495e',
      accent: '#3498db',
      background: '#ecf0f1',
      surface: '#ffffff',
      text: '#2c3e50',
      textSecondary: '#7f8c8d',
      success: '#27ae60',
      warning: '#f39c12',
      error: '#e74c3c',
    },
    fonts: {
      title: 'Noto Sans TC, sans-serif',
      body: 'Noto Sans TC, sans-serif',
      mono: 'Courier New, monospace',
    },
    animations: {
      fadeIn: 25,
      fadeOut: 20,
      slideIn: 35,
      scale: 30,
      bounce: 15,
    },
    spacing: {
      xs: 12,
      sm: 20,
      md: 28,
      lg: 40,
      xl: 56,
    },
    borderRadius: 4,
    shadows: false,
  },
  {
    id: 'warm-caring',
    name: '溫暖關懷',
    description: '溫暖色調，適合長者和慢性病衛教',
    colors: {
      primary: '#8e44ad',
      secondary: '#9b59b6',
      accent: '#e74c3c',
      background: '#fdf2e9',
      surface: '#ffffff',
      text: '#4a235a',
      textSecondary: '#7d3c98',
      success: '#27ae60',
      warning: '#f39c12',
      error: '#e74c3c',
    },
    fonts: {
      title: 'Noto Sans TC, sans-serif',
      body: 'Noto Sans TC, sans-serif',
      mono: 'Courier New, monospace',
    },
    animations: {
      fadeIn: 30,
      fadeOut: 25,
      slideIn: 40,
      scale: 35,
      bounce: 20,
    },
    spacing: {
      xs: 10,
      sm: 18,
      md: 26,
      lg: 34,
      xl: 50,
    },
    borderRadius: 16,
    shadows: true,
  },
  {
    id: 'energetic-fresh',
    name: '活力清新',
    description: '明亮活潑，適合健康促進活動',
    colors: {
      primary: '#e67e22',
      secondary: '#f39c12',
      accent: '#1abc9c',
      background: '#eaf2f8',
      surface: '#ffffff',
      text: '#2c3e50',
      textSecondary: '#7f8c8d',
      success: '#27ae60',
      warning: '#f39c12',
      error: '#e74c3c',
    },
    fonts: {
      title: 'Noto Sans TC, sans-serif',
      body: 'Noto Sans TC, sans-serif',
      mono: 'Courier New, monospace',
    },
    animations: {
      fadeIn: 15,
      fadeOut: 10,
      slideIn: 20,
      scale: 18,
      bounce: 30,
    },
    spacing: {
      xs: 10,
      sm: 16,
      md: 24,
      lg: 32,
      xl: 48,
    },
    borderRadius: 24,
    shadows: true,
  },
];

// ============================================================
// 主題管理器
// ============================================================

export class ThemeManager {
  private themes: VideoTheme[];
  private customThemesDir: string;

  constructor(customThemesDir: string = './themes') {
    this.themes = [...DEFAULT_THEMES];
    this.customThemesDir = customThemesDir;

    // 載入自訂主題
    this.loadCustomThemes();
  }

  /**
   * 載入自訂主題
   */
  private loadCustomThemes(): void {
    if (!fs.existsSync(this.customThemesDir)) {
      fs.mkdirSync(this.customThemesDir, { recursive: true });
      return;
    }

    const files = fs.readdirSync(this.customThemesDir);
    files.forEach(file => {
      if (file.endsWith('.json')) {
        try {
          const filePath = path.join(this.customThemesDir, file);
          const themeData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          if (themeData.id && !this.themes.find(t => t.id === themeData.id)) {
            this.themes.push(themeData);
          }
        } catch (error) {
          console.warn(`⚠️ 無法載入主題: ${file}`);
        }
      }
    });
  }

  /**
   * 獲取所有主題
   */
  getAllThemes(): VideoTheme[] {
    return this.themes;
  }

  /**
   * 根據 ID 獲取主題
   */
  getThemeById(id: string): VideoTheme | undefined {
    return this.themes.find(t => t.id === id);
  }

  /**
   * 創建自訂主題
   */
  createTheme(theme: Omit<VideoTheme, 'id'>): VideoTheme {
    const id = `custom-${Date.now()}`;
    const newTheme: VideoTheme = { ...theme, id };

    // 儲存到檔案
    const filePath = path.join(this.customThemesDir, `${id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(newTheme, null, 2), 'utf-8');

    // 加入主題列表
    this.themes.push(newTheme);

    return newTheme;
  }

  /**
   * 更新主題
   */
  updateTheme(id: string, updates: Partial<VideoTheme>): VideoTheme | null {
    const index = this.themes.findIndex(t => t.id === id);
    if (index === -1) return null;

    // 不允許更新預設主題
    if (DEFAULT_THEMES.find(t => t.id === id)) {
      console.warn('⚠️ 無法更新預設主題');
      return null;
    }

    const updatedTheme = { ...this.themes[index], ...updates };
    this.themes[index] = updatedTheme;

    // 儲存到檔案
    const filePath = path.join(this.customThemesDir, `${id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(updatedTheme, null, 2), 'utf-8');

    return updatedTheme;
  }

  /**
   * 刪除主題
   */
  deleteTheme(id: string): boolean {
    // 不允許刪除預設主題
    if (DEFAULT_THEMES.find(t => t.id === id)) {
      console.warn('⚠️ 無法刪除預設主題');
      return false;
    }

    const index = this.themes.findIndex(t => t.id === id);
    if (index === -1) return false;

    // 從列表移除
    this.themes.splice(index, 1);

    // 刪除檔案
    const filePath = path.join(this.customThemesDir, `${id}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return true;
  }

  /**
   * 列出所有主題
   */
  listThemes(): void {
    console.log('🎨 可用主題:');
    console.log('─'.repeat(60));

    this.themes.forEach(theme => {
      console.log(`\n🎨 ${theme.id}: ${theme.name}`);
      console.log(`   ${theme.description}`);
      console.log(`   主色: ${theme.colors.primary}`);
      console.log(`   圓角: ${theme.borderRadius}px`);
    });
  }

  /**
   * 生成主題 CSS 變數
   */
  generateCSSVariables(theme: VideoTheme): string {
    return `
:root {
  --color-primary: ${theme.colors.primary};
  --color-secondary: ${theme.colors.secondary};
  --color-accent: ${theme.colors.accent};
  --color-background: ${theme.colors.background};
  --color-surface: ${theme.colors.surface};
  --color-text: ${theme.colors.text};
  --color-text-secondary: ${theme.colors.textSecondary};
  --color-success: ${theme.colors.success};
  --color-warning: ${theme.colors.warning};
  --color-error: ${theme.colors.error};
  
  --font-title: ${theme.fonts.title};
  --font-body: ${theme.fonts.body};
  --font-mono: ${theme.fonts.mono};
  
  --border-radius: ${theme.borderRadius}px;
  --spacing-xs: ${theme.spacing.xs}px;
  --spacing-sm: ${theme.spacing.sm}px;
  --spacing-md: ${theme.spacing.md}px;
  --spacing-lg: ${theme.spacing.lg}px;
  --spacing-xl: ${theme.spacing.xl}px;
  
  --animation-fade-in: ${theme.animations.fadeIn} frames;
  --animation-fade-out: ${theme.animations.fadeOut} frames;
  --animation-slide-in: ${theme.animations.slideIn} frames;
  --animation-scale: ${theme.animations.scale} frames;
  --animation-bounce: ${theme.animations.bounce} frames;
}
`;
  }

  /**
   * 生成 React 主題物件
   */
  generateReactTheme(theme: VideoTheme): object {
    return {
      colors: theme.colors,
      fonts: theme.fonts,
      animations: theme.animations,
      spacing: theme.spacing,
      borderRadius: theme.borderRadius,
      shadows: theme.shadows,
    };
  }
}
