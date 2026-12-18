import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createAppConfig } from '@education/config/vite';

export default createAppConfig({
  port: 5173,
  plugins: [react(), tailwindcss()],
});
