import type { PluginOption, UserConfig } from 'vite';

export interface AppConfigOptions {
  /** 开发/预览端口 */
  port: number;
  /** 额外 Vite 插件 */
  plugins?: PluginOption[];
}

/** 创建 app 的 Vite 配置（统一 base、别名、端口、代理占位与构建目标） */
export function createAppConfig(options: AppConfigOptions): UserConfig;
