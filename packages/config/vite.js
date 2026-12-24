import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

const workspaceRoot = path.resolve(process.cwd(), '../..');

/**
 * 创建 app 的 Vite 配置：统一别名、端口、环境变量、代理占位与构建目标。
 * 约定：由 pnpm --filter / turbo 在 app 目录下启动，process.cwd() 即 app 根目录。
 */
export function createAppConfig({ port, plugins = [] } = {}) {
  return defineConfig(({ mode }) => {
    const appRoot = process.cwd();
    const env = loadEnv(mode, appRoot, 'VITE_');
    const publicPath = env.VITE_PUBLIC_PATH || '/';
    const apiBase = env.VITE_API_BASE_URL || '/api';
    const proxyTarget = env.VITE_PROXY_TARGET;

    return {
      base: publicPath,
      plugins,
      resolve: {
        alias: {
          '@': path.resolve(appRoot, 'src'),
          '@education/common': path.resolve(workspaceRoot, 'packages/common/src/index.ts'),
          '@education/request': path.resolve(workspaceRoot, 'packages/request/src/index.ts'),
          '@education/api': path.resolve(workspaceRoot, 'packages/api/src/index.ts'),
        },
      },
      server: {
        port,
        strictPort: false,
        host: true,
        proxy:
          proxyTarget && apiBase.startsWith('/')
            ? {
                [apiBase]: {
                  target: proxyTarget,
                  changeOrigin: true,
                },
              }
            : undefined,
      },
      preview: {
        port,
        strictPort: false,
      },
      build: {
        target: 'es2022',
        sourcemap: env.VITE_BUILD_SOURCEMAP === 'true',
      },
    };
  });
}
