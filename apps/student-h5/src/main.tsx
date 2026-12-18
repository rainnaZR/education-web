import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'antd-mobile/es/global';
import { AppProviders } from '@/app/providers';
import { setupRequest } from '@/app/request';
import '@/styles/index.css';

setupRequest();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>,
);
