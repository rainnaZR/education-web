import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createAppConfig } from '@education/config/vite';

export default createAppConfig({
  port: 1768,
  plugins: [react(), tailwindcss()],
});
