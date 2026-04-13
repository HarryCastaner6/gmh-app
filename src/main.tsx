import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { Toaster } from "@/components/ui/toaster"
import { setupGlobalErrorHandlers } from '@/lib/errorReporter'

// Initialize global error monitoring
setupGlobalErrorHandlers();

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <Toaster />
  </>
);
