import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { OrderStoreProvider } from './hooks/useOrderStore';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OrderStoreProvider>
      <App />
    </OrderStoreProvider>
  </StrictMode>,
);
