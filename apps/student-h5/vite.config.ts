import react from '@vitejs/plugin-react';
import { createAppConfig } from '@education/config/vite';

export default createAppConfig({
  port: 5175,
  plugins: [react()],
});
