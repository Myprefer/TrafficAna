import { Button, ConfigProvider } from 'antd';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

function TestComponent() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>测试页面</h1>
      <Button type="primary">这是一个测试按钮</Button>
    </div>
  );
}

function App() {
  return (
    <ConfigProvider>
      <Router>
        <Routes>
          <Route path="/" element={<TestComponent />} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;