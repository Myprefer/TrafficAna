import {
    CloudServerOutlined,
    DeleteOutlined,
    EditOutlined,
    PlusOutlined,
    SettingOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Form, Input, Modal, Progress, Row, Select, Space, Statistic, Switch, Table, Tag } from 'antd';
import React, { useState } from 'react';
import { useSystemStore } from '../store';
import type { MitigationStrategy, ModelStatus } from '../types';
import { formatDate, getStatusColor } from '../utils';

const { Option } = Select;
const { TextArea } = Input;

const Configuration: React.FC = () => {
  const { models, setModels, strategies, setStrategies } = useSystemStore();
  const [modelModalVisible, setModelModalVisible] = useState(false);
  const [strategyModalVisible, setStrategyModalVisible] = useState(false);
  const [editingModel, setEditingModel] = useState<ModelStatus | null>(null);
  const [editingStrategy, setEditingStrategy] = useState<MitigationStrategy | null>(null);
  const [form] = Form.useForm();

  // 初始化策略数据
  React.useEffect(() => {
    if (strategies.length === 0) {
      const mockStrategies: MitigationStrategy[] = [
        {
          id: 'strategy_1',
          name: '高频连接限制',
          type: 'rate-limit',
          conditions: ['连接频率 > 100/秒', '来源IP重复度 > 80%'],
          actions: ['限制连接速率至10/秒', '临时阻断5分钟'],
          isActive: true,
          successRate: 94.5,
        },
        {
          id: 'strategy_2',
          name: '恶意IP自动阻断',
          type: 'block-ip',
          conditions: ['威胁情报匹配', '攻击置信度 > 90%'],
          actions: ['立即阻断源IP', '加入黑名单24小时'],
          isActive: true,
          successRate: 98.2,
        },
        {
          id: 'strategy_3',
          name: '资产隔离保护',
          type: 'isolate-asset',
          conditions: ['检测到APT攻击', '横向移动迹象'],
          actions: ['隔离受影响资产', '启动深度检查'],
          isActive: false,
          successRate: 87.3,
        },
        {
          id: 'strategy_4',
          name: 'SDN流量清洗',
          type: 'sdn-flow',
          conditions: ['DDoS攻击检测', '流量异常放大'],
          actions: ['下发清洗流表', '重定向至清洗设备'],
          isActive: true,
          successRate: 91.8,
        },
      ];
      setStrategies(mockStrategies);
    }
  }, [strategies.length, setStrategies]);

  const handleModelToggle = (modelId: string, enabled: boolean) => {
    setModels(models.map(model => 
      model.id === modelId 
        ? { ...model, status: enabled ? 'online' : 'offline' }
        : model
    ));
  };

  const handleStrategyToggle = (strategyId: string, enabled: boolean) => {
    setStrategies(strategies.map(strategy => 
      strategy.id === strategyId 
        ? { ...strategy, isActive: enabled }
        : strategy
    ));
  };

  const handleEditModel = (model: ModelStatus) => {
    setEditingModel(model);
    setModelModalVisible(true);
    form.setFieldsValue(model);
  };

  const handleEditStrategy = (strategy: MitigationStrategy) => {
    setEditingStrategy(strategy);
    setStrategyModalVisible(true);
    form.setFieldsValue({
      ...strategy,
      conditions: strategy.conditions.join('\n'),
      actions: strategy.actions.join('\n'),
    });
  };

  const handleSaveModel = (values: any) => {
    if (editingModel) {
      setModels(models.map(model => 
        model.id === editingModel.id 
          ? { ...model, ...values, lastUpdate: new Date() }
          : model
      ));
    }
    setModelModalVisible(false);
    setEditingModel(null);
    form.resetFields();
  };

  const handleSaveStrategy = (values: any) => {
    const strategyData = {
      ...values,
      conditions: values.conditions.split('\n').filter((c: string) => c.trim()),
      actions: values.actions.split('\n').filter((a: string) => a.trim()),
    };

    if (editingStrategy) {
      setStrategies(strategies.map(strategy => 
        strategy.id === editingStrategy.id 
          ? { ...strategy, ...strategyData }
          : strategy
      ));
    } else {
      const newStrategy: MitigationStrategy = {
        id: `strategy_${Date.now()}`,
        ...strategyData,
        successRate: 0,
      };
      setStrategies([...strategies, newStrategy]);
    }
    
    setStrategyModalVisible(false);
    setEditingStrategy(null);
    form.resetFields();
  };

  // 模型表格列配置
  const modelColumns = [
    {
      title: '模型名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{type}</Tag>,
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status === 'online' ? '在线' : status === 'warning' ? '警告' : '离线'}
        </Tag>
      ),
      width: 100,
    },
    {
      title: '准确率',
      dataIndex: 'accuracy',
      key: 'accuracy',
      render: (accuracy: number) => (
        <Progress percent={accuracy} size="small" />
      ),
      width: 150,
    },
    {
      title: '最后更新',
      dataIndex: 'lastUpdate',
      key: 'lastUpdate',
      render: (date: Date) => formatDate(date),
      width: 150,
    },
    {
      title: '启用状态',
      key: 'enabled',
      render: (_: any, record: ModelStatus) => (
        <Switch
          checked={record.status === 'online'}
          onChange={(checked) => handleModelToggle(record.id, checked)}
        />
      ),
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: ModelStatus) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditModel(record)}
            size="small"
          >
            配置
          </Button>
        </Space>
      ),
      width: 100,
    },
  ];

  // 策略表格列配置
  const strategyColumns = [
    {
      title: '策略名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const typeMap = {
          'rate-limit': { color: 'blue', text: '限速' },
          'block-ip': { color: 'red', text: '阻断IP' },
          'isolate-asset': { color: 'orange', text: '资产隔离' },
          'sdn-flow': { color: 'green', text: 'SDN流表' },
        };
        const config = typeMap[type as keyof typeof typeMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
      width: 120,
    },
    {
      title: '成功率',
      dataIndex: 'successRate',
      key: 'successRate',
      render: (rate: number) => (
        <Progress percent={rate} size="small" />
      ),
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? '启用' : '禁用'}
        </Tag>
      ),
      width: 100,
    },
    {
      title: '启用状态',
      key: 'toggle',
      render: (_: any, record: MitigationStrategy) => (
        <Switch
          checked={record.isActive}
          onChange={(checked) => handleStrategyToggle(record.id, checked)}
        />
      ),
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: MitigationStrategy) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditStrategy(record)}
            size="small"
          >
            编辑
          </Button>
          <Button
            type="link"
            icon={<DeleteOutlined />}
            danger
            size="small"
          >
            删除
          </Button>
        </Space>
      ),
      width: 120,
    },
  ];

  return (
    <div>
      {/* 系统性能统计 */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="系统性能统计概览" size="small">
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="在线模型数"
                    value={models.filter(m => m.status === 'online').length}
                    suffix={`/ ${models.length}`}
                    prefix={<CloudServerOutlined style={{ color: '#52c41a' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="活跃策略数"
                    value={strategies.filter(s => s.isActive).length}
                    suffix={`/ ${strategies.length}`}
                    prefix={<SettingOutlined style={{ color: '#1890ff' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="平均准确率"
                    value={models.reduce((sum, m) => sum + m.accuracy, 0) / models.length || 0}
                    suffix="%"
                    precision={1}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="策略成功率"
                    value={strategies.reduce((sum, s) => sum + s.successRate, 0) / strategies.length || 0}
                    suffix="%"
                    precision={1}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 模型管理 */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card
            title="深度学习模型管理"
            size="small"
            extra={
              <Button type="primary" icon={<PlusOutlined />}>
                部署新模型
              </Button>
            }
          >
            <Table
              columns={modelColumns}
              dataSource={models}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      {/* 缓解策略管理 */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card
            title="缓解策略配置"
            size="small"
            extra={
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => {
                  setEditingStrategy(null);
                  setStrategyModalVisible(true);
                  form.resetFields();
                }}
              >
                新增策略
              </Button>
            }
          >
            <Table
              columns={strategyColumns}
              dataSource={strategies}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      {/* 模型配置模态框 */}
      <Modal
        title={`配置模型 - ${editingModel?.name}`}
        open={modelModalVisible}
        onCancel={() => {
          setModelModalVisible(false);
          setEditingModel(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveModel}
        >
          <Form.Item
            name="name"
            label="模型名称"
            rules={[{ required: true, message: '请输入模型名称' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="type"
            label="模型类型"
            rules={[{ required: true, message: '请选择模型类型' }]}
          >
            <Select>
              <Option value="CNN">CNN</Option>
              <Option value="LSTM">LSTM</Option>
              <Option value="GRU">GRU</Option>
              <Option value="CNN-Transformer">CNN-Transformer</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="accuracy"
            label="准确率 (%)"
            rules={[{ required: true, message: '请输入准确率' }]}
          >
            <Input type="number" min={0} max={100} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 策略配置模态框 */}
      <Modal
        title={editingStrategy ? `编辑策略 - ${editingStrategy.name}` : '新增策略'}
        open={strategyModalVisible}
        onCancel={() => {
          setStrategyModalVisible(false);
          setEditingStrategy(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveStrategy}
        >
          <Form.Item
            name="name"
            label="策略名称"
            rules={[{ required: true, message: '请输入策略名称' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="type"
            label="策略类型"
            rules={[{ required: true, message: '请选择策略类型' }]}
          >
            <Select>
              <Option value="rate-limit">限速</Option>
              <Option value="block-ip">阻断IP</Option>
              <Option value="isolate-asset">资产隔离</Option>
              <Option value="sdn-flow">SDN流表</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="conditions"
            label="触发条件"
            rules={[{ required: true, message: '请输入触发条件' }]}
          >
            <TextArea rows={4} placeholder="每行一个条件" />
          </Form.Item>
          <Form.Item
            name="actions"
            label="执行动作"
            rules={[{ required: true, message: '请输入执行动作' }]}
          >
            <TextArea rows={4} placeholder="每行一个动作" />
          </Form.Item>
          <Form.Item
            name="isActive"
            label="启用状态"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Configuration;