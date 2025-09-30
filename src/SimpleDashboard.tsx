import { Card, Col, Row } from 'antd';
import React from 'react';

const SimpleDashboard: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <Row gutter={[24, 24]}>
        <Col span={12}>
          <Card title="测试卡片1">
            <p>这是一个简化的Dashboard组件</p>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="测试卡片2">
            <p>如果你能看到这个，说明基本布局没有问题</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SimpleDashboard;