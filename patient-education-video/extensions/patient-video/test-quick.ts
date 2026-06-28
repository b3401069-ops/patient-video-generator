/**
 * 快速測試腳本 - 測試 CLI 工具的基本功能
 */

import { execSync } from 'child_process';

console.log('🧪 開始測試病人衛教影片生成器 CLI 工具...\n');

// 測試 1: 列出工具
console.log('📋 測試 1: 列出可用工具');
try {
  const output = execSync('npx ts-node cli.ts tools', { encoding: 'utf-8' });
  console.log('✅ 成功');
  console.log(output);
} catch (error) {
  console.error('❌ 失敗:', error);
}

// 測試 2: 查看幫助
console.log('📖 測試 2: 查看幫助');
try {
  const output = execSync('npx ts-node cli.ts --help', { encoding: 'utf-8' });
  console.log('✅ 成功');
  console.log(output);
} catch (error) {
  console.error('❌ 失敗:', error);
}

// 測試 3: 查看 analyze 命令幫助
console.log('📝 測試 3: 查看 analyze 命令幫助');
try {
  const output = execSync('npx ts-node cli.ts analyze --help', { encoding: 'utf-8' });
  console.log('✅ 成功');
  console.log(output);
} catch (error) {
  console.error('❌ 失敗:', error);
}

console.log('🎉 測試完成！');
