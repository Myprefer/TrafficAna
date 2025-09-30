import {
    ExclamationCircleOutlined,
    EyeOutlined,
    SafetyCertificateOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Descriptions, Input, Modal, Row, Select, Space, Table, Tag, Timeline } from 'antd';
import React, { useState } from 'react';
import { useSystemStore } from '../store';
import type { SecurityEvent } from '../types';
import { formatDate, getSeverityColor } from '../utils';

const { Search } = Input;
const { Option } = Select;

const SecurityEvents: React.FC = () => {
  const { events, updateEvent } = useSystemStore();
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [filters, setFilters] = useState({
    severity: '',
    status: '',
    attackType: '',
    sourceIp: '',
  });

  // 应用过滤器
  const filteredEvents = events.filter(event => {
    if (filters.severity && event.severity !== filters.severity) return false;
    if (filters.status && event.status !== filters.status) return false;
    if (filters.attackType && !event.attackType.includes(filters.attackType)) return false;
    if (filters.sourceIp && !event.sourceIp.includes(filters.sourceIp)) return false;
    return true;
  });

  const handleViewDetail = (event: SecurityEvent) => {
    setSelectedEvent(event);
    setDetailModalVisible(true);
  };

  const handleUpdateStatus = (eventId: string, status: SecurityEvent['status']) => {
    updateEvent(eventId, { status });
  };

  const handleMitigateAttack = (event: SecurityEvent) => {
    // 模拟缓解攻击
    Modal.confirm({
      title: '确认执行缓解策略',
      content: `是否对事件 ${event.id} 执行自动缓解策略：${event.responseStrategy}？`,
      onOk: () => {
        updateEvent(event.id, { status: 'investigating' });
        Modal.success({
          title: '缓解策略执行成功',
          content: '系统已自动执行缓解策略，正在监控效果。',
        });
      },
    });
  };

  const handleStartTraceback = (_event: SecurityEvent) => {
    // 启动攻击溯源
    Modal.success({
      title: '攻击溯源已启动',
      content: '系统正在分析攻击路径，请前往攻击溯源中心查看进度。',
    });
  };

  // 表格列配置
  const columns = [
    {
      title: '事件ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
    },
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (date: Date) => formatDate(date),
      width: 150,
    },
    {
      title: '严重性',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity: string) => (
        <Tag color={getSeverityColor(severity)}>
          {severity.toUpperCase()}
        </Tag>
      ),
      width: 100,
    },
    {
      title: '攻击类型',
      dataIndex: 'attackType',
      key: 'attackType',
      width: 150,
    },
    {
      title: '源IP',
      dataIndex: 'sourceIp',
      key: 'sourceIp',
      width: 120,
    },
    {
      title: '目标IP',
      dataIndex: 'destinationIp',
      key: 'destinationIp',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: SecurityEvent) => (
        <Select
          value={status}
          style={{ width: 100 }}
          size="small"
          onChange={(value) => handleUpdateStatus(record.id, value as SecurityEvent['status'])}
        >
          <Option value="new">
            <Tag color="red">新</Tag>
          </Option>
          <Option value="investigating">
            <Tag color="orange">调查中</Tag>
          </Option>
          <Option value="resolved">
            <Tag color="green">已解决</Tag>
          </Option>
        </Select>
      ),
      width: 120,
    },
    {
      title: '检测模型',
      dataIndex: 'detectionModel',
      key: 'detectionModel',
      width: 150,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: SecurityEvent) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
            size="small"
          >
            详情
          </Button>
          <Button
            type="link"
            icon={<SafetyCertificateOutlined />}
            onClick={() => handleMitigateAttack(record)}
            size="small"
            disabled={record.status === 'resolved'}
          >
            缓解
          </Button>
        </Space>
      ),
      width: 120,
    },
  ];

  return (
    <div>
      {/* 过滤器 */}
      <Card title="事件过滤" size="small" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={4}>
            <Select
              placeholder="严重性"
              value={filters.severity}
              onChange={(value) => setFilters(prev => ({ ...prev, severity: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="critical">严重</Option>
              <Option value="high">高</Option>
              <Option value="medium">中</Option>
              <Option value="low">低</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="状态"
              value={filters.status}
              onChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="new">新</Option>
              <Option value="investigating">调查中</Option>
              <Option value="resolved">已解决</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Search
              placeholder="攻击类型"
              value={filters.attackType}
              onChange={(e) => setFilters(prev => ({ ...prev, attackType: e.target.value }))}
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={4}>
            <Search
              placeholder="源IP"
              value={filters.sourceIp}
              onChange={(e) => setFilters(prev => ({ ...prev, sourceIp: e.target.value }))}
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={4}>
            <Button
              type="primary"
              onClick={() => setFilters({ severity: '', status: '', attackType: '', sourceIp: '' })}
            >
              清除过滤
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 事件列表 */}
      <Card title="安全事件列表" size="small">
        <Table
          columns={columns}
          dataSource={filteredEvents}
          rowKey="id"
          pagination={{
            pageSize: 20,
            showTotal: (total) => `共 ${total} 条记录`,
            showSizeChanger: true,
          }}
          size="small"
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 事件详情模态框 */}
      <Modal
        title={`事件详情 - ${selectedEvent?.id}`}
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={800}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          <Button
            key="mitigate"
            type="primary"
            icon={<SafetyCertificateOutlined />}
            onClick={() => selectedEvent && handleMitigateAttack(selectedEvent)}
            disabled={selectedEvent?.status === 'resolved'}
          >
            执行缓解策略
          </Button>,
          <Button
            key="traceback"
            type="primary"
            icon={<SearchOutlined />}
            onClick={() => selectedEvent && handleStartTraceback(selectedEvent)}
          >
            启动攻击溯源
          </Button>,
        ]}
      >
        {selectedEvent && (
          <div>
            {/* 事件摘要 */}
            <Card title="事件摘要" size="small" style={{ marginBottom: 16 }}>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="事件ID">{selectedEvent.id}</Descriptions.Item>
                <Descriptions.Item label="发生时间">{formatDate(selectedEvent.timestamp)}</Descriptions.Item>
                <Descriptions.Item label="严重性">
                  <Tag color={getSeverityColor(selectedEvent.severity)}>
                    {selectedEvent.severity.toUpperCase()}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                  <Tag color={selectedEvent.status === 'resolved' ? 'green' : selectedEvent.status === 'investigating' ? 'orange' : 'red'}>
                    {selectedEvent.status === 'new' ? '新' : selectedEvent.status === 'investigating' ? '调查中' : '已解决'}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="攻击类型">{selectedEvent.attackType}</Descriptions.Item>
                <Descriptions.Item label="检测模型">{selectedEvent.detectionModel}</Descriptions.Item>
                <Descriptions.Item label="源IP地址">{selectedEvent.sourceIp}</Descriptions.Item>
                <Descriptions.Item label="目标IP地址">{selectedEvent.destinationIp}</Descriptions.Item>
                <Descriptions.Item label="响应策略" span={2}>{selectedEvent.responseStrategy}</Descriptions.Item>
                <Descriptions.Item label="事件描述" span={2}>{selectedEvent.description}</Descriptions.Item>
              </Descriptions>
            </Card>

            {/* 特征证据 */}
            <Card title="特征证据" size="small" style={{ marginBottom: 16 }}>
              <Timeline>
                {selectedEvent.evidence.map((evidence, index) => (
                  <Timeline.Item
                    key={index}
                    color={index === 0 ? 'red' : 'blue'}
                    dot={index === 0 ? <ExclamationCircleOutlined style={{ fontSize: '16px' }} /> : undefined}
                  >
                    <div style={{ fontWeight: 'bold' }}>证据 {index + 1}</div>
                    <div>{evidence}</div>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                      检测时间: {formatDate(new Date(selectedEvent.timestamp.getTime() + index * 1000))}
                    </div>
                  </Timeline.Item>
                ))}
              </Timeline>
            </Card>

            {/* 攻击时间线 */}
            <Card title="攻击时间线" size="small">
              <Timeline>
                <Timeline.Item color="red">
                  <div style={{ fontWeight: 'bold' }}>攻击开始</div>
                  <div>检测到异常流量特征</div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    {formatDate(new Date(selectedEvent.timestamp.getTime() - 30000))}
                  </div>
                </Timeline.Item>
                <Timeline.Item color="orange">
                  <div style={{ fontWeight: 'bold' }}>模型识别</div>
                  <div>{selectedEvent.detectionModel} 识别为 {selectedEvent.attackType}</div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    {formatDate(selectedEvent.timestamp)}
                  </div>
                </Timeline.Item>
                <Timeline.Item color="blue">
                  <div style={{ fontWeight: 'bold' }}>告警生成</div>
                  <div>系统生成安全告警事件</div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    {formatDate(new Date(selectedEvent.timestamp.getTime() + 5000))}
                  </div>
                </Timeline.Item>
                {selectedEvent.status !== 'new' && (
                  <Timeline.Item color="green">
                    <div style={{ fontWeight: 'bold' }}>处置开始</div>
                    <div>开始执行缓解策略</div>
                    <div style={{ fontSize: 12, color: '#666' }}>
                      {formatDate(new Date(selectedEvent.timestamp.getTime() + 10000))}
                    </div>
                  </Timeline.Item>
                )}
              </Timeline>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SecurityEvents;