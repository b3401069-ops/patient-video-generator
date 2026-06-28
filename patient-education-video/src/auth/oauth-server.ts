/**
 * OpenAI Codex OAuth 授權伺服器
 *
 * 使用方式：
 * 1. 執行 `npx ts-node src/auth/oauth-server.ts`
 * 2. 在瀏覽器中打開 http://localhost:8765
 * 3. 點擊「登入 OpenAI」按鈕
 * 4. 在 OpenAI 網頁上完成授權
 * 5. 權杖會自動儲存到 .env 檔案
 */

import * as http from 'http';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import * as url from 'url';
import * as dotenv from 'dotenv';

// 載入環境變數
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// ============================================================
// OpenAI OAuth 端點
// ============================================================
const OPENAI_AUTH_ENDPOINT = 'https://auth0.openai.com/authorize';
const OPENAI_TOKEN_ENDPOINT = 'https://auth0.openai.com/oauth/token';

// ============================================================
// 配置
// ============================================================
// 使用已開放的端口（8012）
const PORT = 8012;
const REDIRECT_URI = `http://localhost:35659/callback`;

// ============================================================
// PKCE 工具函式
// ============================================================
function generateCodeVerifier(): string {
  return crypto.randomBytes(32).toString('base64url');
}

function generateCodeChallenge(verifier: string): string {
  return crypto.createHash('sha256').update(verifier).digest('base64url');
}

function generateState(): string {
  return crypto.randomBytes(16).toString('hex');
}

// ============================================================
// OAuth 授權請求
// ============================================================
interface OAuthState {
  codeVerifier: string;
  state: string;
}

// ============================================================
// 主伺服器
// ============================================================
class OAuthServer {
  private server: http.Server;
  private oauthState: OAuthState | null = null;
  private accessToken: string | null = null;

  constructor() {
    this.server = http.createServer(this.handleRequest.bind(this));
  }

  /**
   * 啟動伺服器
   */
  start(): void {
    this.server.listen(PORT, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════════════╗');
      console.log('║    OpenAI Codex OAuth 授權伺服器                 ║');
      console.log('╚══════════════════════════════════════════════════╝');
      console.log('');
      console.log(`🌐 請在瀏覽器中打開: http://localhost:${PORT}`);
      console.log('');
      console.log('📋 流程說明:');
      console.log('   1. 點擊「登入 OpenAI」按鈕');
      console.log('   2. 在 OpenAI 網頁上完成授權');
      console.log('   3. 權杖會自動儲存到 .env 檔案');
      console.log('');
    });
  }

  /**
   * 處理 HTTP 請求
   */
  private async handleRequest(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    const parsedUrl = url.parse(req.url || '', true);
    const pathname = parsedUrl.pathname;

    try {
      switch (pathname) {
        case '/':
          await this.handleHome(req, res);
          break;
        case '/login':
          await this.handleLogin(req, res);
          break;
        case '/callback':
          await this.handleCallback(req, res, parsedUrl.query);
          break;
        case '/status':
          await this.handleStatus(req, res);
          break;
        default:
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<h1>404 - 頁面不存在</h1>');
      }
    } catch (error: any) {
      console.error('❌ 請求處理錯誤:', error);
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>500 - 伺服器錯誤</h1><pre>${error.message}</pre>`);
    }
  }

  /**
   * 首頁 - 顯示登入按鈕
   */
  private async handleHome(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    const hasToken = this.accessToken ||
      (process.env.OPENAI_OAUTH_TOKEN &&
       process.env.OPENAI_OAUTH_TOKEN !== 'your-oauth-token-here');

    const html = `
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OpenAI Codex OAuth 授權</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      color: #e2e8f0;
    }
    .container {
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 16px;
      padding: 48px;
      max-width: 500px;
      width: 90%;
      text-align: center;
      backdrop-filter: blur(10px);
    }
    .logo {
      font-size: 48px;
      margin-bottom: 16px;
    }
    h1 {
      font-size: 24px;
      margin-bottom: 8px;
      color: #f8fafc;
    }
    .subtitle {
      color: #94a3b8;
      margin-bottom: 32px;
      font-size: 14px;
    }
    .status {
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 24px;
      font-size: 14px;
    }
    .status.success {
      background: rgba(34, 197, 94, 0.2);
      border: 1px solid rgba(34, 197, 94, 0.3);
      color: #4ade80;
    }
    .status.info {
      background: rgba(59, 130, 246, 0.2);
      border: 1px solid rgba(59, 130, 246, 0.3);
      color: #60a5fa;
    }
    .btn {
      display: inline-block;
      padding: 16px 32px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      text-decoration: none;
    }
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
    }
    .btn:active {
      transform: translateY(0);
    }
    .info {
      margin-top: 24px;
      padding: 16px;
      background: rgba(30, 41, 59, 0.5);
      border-radius: 8px;
      text-align: left;
      font-size: 13px;
      color: #94a3b8;
    }
    .info h3 {
      color: #e2e8f0;
      margin-bottom: 8px;
      font-size: 14px;
    }
    .info ul {
      list-style: none;
      padding: 0;
    }
    .info li {
      padding: 4px 0;
    }
    .info li::before {
      content: "•";
      color: #10b981;
      margin-right: 8px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">🔐</div>
    <h1>OpenAI Codex OAuth 授權</h1>
    <p class="subtitle">病人衛教影片生成系統</p>

    ${hasToken ? `
      <div class="status success">
        ✅ 已有有效的 OAuth 權杖
      </div>
      <p style="color: #94a3b8; font-size: 13px; margin-bottom: 16px;">
        若要重新取得權杖，請點擊下方按鈕
      </p>
    ` : `
      <div class="status info">
        ⏳ 尚未設定 OAuth 權杖
      </div>
    `}

    <a href="/login" class="btn">
      🔑 登入 OpenAI
    </a>

    <div class="info">
      <h3>📋 使用說明</h3>
      <ul>
        <li>點擊「登入 OpenAI」按鈕</li>
        <li>在 OpenAI 網頁上完成授權</li>
        <li>權杖會自動儲存到 .env 檔案</li>
        <li>儲存後即可使用 GPT-5.5 和 image-02</li>
      </ul>
    </div>
  </div>
</body>
</html>
    `;

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  }

  /**
   * 登入 - 重導向到 OpenAI 授權端點
   */
  private async handleLogin(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    // 產生 PKCE 參數
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = generateCodeChallenge(codeVerifier);
    const state = generateState();

    // 儲存狀態（用於驗證回調）
    this.oauthState = { codeVerifier, state };

    // 建構授權 URL
    const authParams = new URLSearchParams({
      response_type: 'code',
      client_id: 'openai-codex',  // OpenAI Codex 的 client_id
      redirect_uri: REDIRECT_URI,
      scope: 'openid profile email',
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    const authUrl = `${OPENAI_AUTH_ENDPOINT}?${authParams.toString()}`;

    console.log('🔄 重導向到 OpenAI 授權頁面...');
    console.log('   授權 URL:', authUrl);

    // 重導向到 OpenAI
    res.writeHead(302, { Location: authUrl });
    res.end();
  }

  /**
   * 回調 - 處理授權碼
   */
  private async handleCallback(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    query: any
  ): Promise<void> {
    const { code, state, error, error_description } = query;

    // 檢查錯誤
    if (error) {
      console.error('❌ 授權錯誤:', error, error_description);
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <h1>❌ 授權錯誤</h1>
        <p>${error_description || error}</p>
        <a href="/">返回首頁</a>
      `);
      return;
    }

    // 驗證 state
    if (!this.oauthState || state !== this.oauthState.state) {
      console.error('❌ State 驗證失敗');
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <h1>❌ State 驗證失敗</h1>
        <p>可能遭受 CSRF 攻擊，請重新嘗試。</p>
        <a href="/">返回首頁</a>
      `);
      return;
    }

    // 檢查授權碼
    if (!code) {
      console.error('❌ 未收到授權碼');
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <h1>❌ 未收到授權碼</h1>
        <p>請重新嘗試授權流程。</p>
        <a href="/">返回首頁</a>
      `);
      return;
    }

    console.log('✅ 收到授權碼，正在交換權杖...');

    try {
      // 交換授權碼取得存取權杖
      const tokenResponse = await fetch(OPENAI_TOKEN_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: REDIRECT_URI,
          code_verifier: this.oauthState.codeVerifier,
          client_id: 'openai-codex',
        }).toString(),
      });

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text();
        throw new Error(`Token 交換失敗: ${tokenResponse.status} - ${errorText}`);
      }

      const tokenData = await tokenResponse.json() as any;
      this.accessToken = tokenData.access_token;

      console.log('✅ 成功取得存取權杖！');

      // 儲存權杖到 .env 檔案
      if (this.accessToken) {
        this.saveTokenToEnv(this.accessToken);
      }

      // 顯示成功頁面
      const html = `
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>✅ 授權成功</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      color: #e2e8f0;
    }
    .container {
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 16px;
      padding: 48px;
      max-width: 600px;
      width: 90%;
      text-align: center;
    }
    .success-icon {
      font-size: 64px;
      margin-bottom: 16px;
    }
    h1 {
      color: #4ade80;
      margin-bottom: 16px;
    }
    .token-preview {
      margin: 24px 0;
      padding: 16px;
      background: rgba(0, 0, 0, 0.3);
      border-radius: 8px;
      font-family: monospace;
      font-size: 14px;
      word-break: break-all;
      color: #4ade80;
    }
    .info {
      margin-top: 24px;
      padding: 16px;
      background: rgba(30, 41, 59, 0.5);
      border-radius: 8px;
      text-align: left;
      font-size: 14px;
      color: #94a3b8;
    }
    .info h3 {
      color: #e2e8f0;
      margin-bottom: 8px;
    }
    .code {
      background: rgba(0, 0, 0, 0.3);
      padding: 2px 6px;
      border-radius: 4px;
      font-family: monospace;
      color: #60a5fa;
    }
    .btn {
      display: inline-block;
      margin-top: 24px;
      padding: 12px 24px;
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.2s;
    }
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="success-icon">🎉</div>
    <h1>授權成功！</h1>
    <p>你的 OpenAI Codex OAuth 權杖已儲存到 .env 檔案</p>

    <div class="token-preview">
      權杖: ${this.accessToken?.substring(0, 20)}...${this.accessToken?.substring(this.accessToken.length - 10)}
    </div>

    <div class="info">
      <h3>📋 接下來你可以：</h3>
      <ul style="list-style: none; padding: 0;">
        <li style="padding: 8px 0;">✅ 使用 GPT-5.5 進行文本分析</li>
        <li style="padding: 8px 0;">✅ 使用 image-02 生成醫學插圖</li>
        <li style="padding: 8px 0;">✅ 啟動 Remotion Studio 預覽影片</li>
      </ul>
    </div>

    <div class="info">
      <h3>🚀 快速開始</h3>
      <p style="margin-bottom: 8px;">執行以下命令來測試系統：</p>
      <div style="background: rgba(0,0,0,0.3); padding: 12px; border-radius: 8px; text-align: left;">
        <span class="code">npm run test:gpt</span>
      </div>
    </div>

    <a href="/" class="btn">返回首頁</a>
  </div>
</body>
</html>
      `;

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);

    } catch (error: any) {
      console.error('❌ 權杖交換失敗:', error);
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <h1>❌ 權杖交換失敗</h1>
        <pre>${error.message}</pre>
        <a href="/">返回首頁</a>
      `);
    }
  }

  /**
   * 狀態端點
   */
  private async handleStatus(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    const hasToken = this.accessToken ||
      (process.env.OPENAI_OAUTH_TOKEN &&
       process.env.OPENAI_OAUTH_TOKEN !== 'your-oauth-token-here');

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      hasToken: !!hasToken,
      tokenPreview: hasToken
        ? `${String(hasToken).substring(0, 10)}...${String(hasToken).substring(String(hasToken).length - 5)}`
        : null,
    }));
  }

  /**
   * 儲存權杖到 .env 檔案
   */
  private saveTokenToEnv(token: string): void {
    const envPath = path.resolve(__dirname, '../../.env');
    let envContent = fs.readFileSync(envPath, 'utf-8');

    // 替換或新增 OPENAI_OAUTH_TOKEN
    if (envContent.includes('OPENAI_OAUTH_TOKEN=')) {
      envContent = envContent.replace(
        /OPENAI_OAUTH_TOKEN=.*/,
        `OPENAI_OAUTH_TOKEN=${token}`
      );
    } else {
      envContent += `\nOPENAI_OAUTH_TOKEN=${token}\n`;
    }

    // 確保認證類型設為 oauth
    if (envContent.includes('OPENAI_AUTH_TYPE=')) {
      envContent = envContent.replace(
        /OPENAI_AUTH_TYPE=.*/,
        'OPENAI_AUTH_TYPE=oauth'
      );
    } else {
      envContent = `\nOPENAI_AUTH_TYPE=oauth\n${envContent}`;
    }

    fs.writeFileSync(envPath, envContent, 'utf-8');
    console.log('💾 權杖已儲存到 .env 檔案');
  }
}

// ============================================================
// 啟動伺服器
// ============================================================
const server = new OAuthServer();
server.start();
