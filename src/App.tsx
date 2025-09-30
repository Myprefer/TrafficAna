import { ConfigProvider } from 'antd';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
// import zhCN from 'antd/locale/zh_CN';
import './App.css';
import MainLayout from './components/MainLayout';
import AttackTraceback from './pages/AttackTraceback';
import Configuration from './pages/Configuration';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import SecurityEvents from './pages/SecurityEvents';
import TrafficAnalysis from './pages/TrafficAnalysis';

function App() {
  return (
    <ConfigProvider>
      <Router>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/traffic" element={<TrafficAnalysis />} />
            <Route path="/events" element={<SecurityEvents />} />
            <Route path="/traceback" element={<AttackTraceback />} />
            <Route path="/config" element={<Configuration />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </MainLayout>
      </Router>
    </ConfigProvider>
  );
}

export default App;
