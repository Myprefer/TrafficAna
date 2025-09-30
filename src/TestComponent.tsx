import { Card } from 'antd';
import React from 'react';

const TestComponent: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <Card title="测试组件">
        <p>如果你能看到这个文字，说明React应用正在运行</p>
      </Card>
    </div>
  );
};

export default TestComponent;