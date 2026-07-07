import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/AppShell';
import { ToastProvider } from './components/Toasts';
import ScanPage from './pages/ScanPage';
import HistoryPage from './pages/HistoryPage';
import ScanDetailPage from './pages/ScanDetailPage';

export default function App() {
  return (
    <ToastProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<ScanPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/scans/:uuid" element={<ScanDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </ToastProvider>
  );
}
