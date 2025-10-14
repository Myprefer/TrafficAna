import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, FilterOutlined, PlayCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Col, Input, Progress, Row, Select, Space, Statistic, Table, Tag, message } from 'antd';
import ReactECharts from 'echarts-for-react';
import React, { useEffect, useRef, useState } from 'react';
import { trafficMonitor } from '../services/trafficMonitor';
import { useSystemStore } from '../store';
import type { TrafficData } from '../types';
import { formatDate } from '../utils';

const { Search } = Input;
const { Option } = Select;

const TrafficAnalysis: React.FC = () => {
  const { trafficData, setTrafficData, addTrafficData } = useSystemStore();
  const [filteredData, setFilteredData] = useState<TrafficData[]>([]);
  const [filters, setFilters] = useState({
    protocol: '',
    sourceIp: '',
    destinationIp: '',
    isMalicious: '',
  });
  const [isConnected, setIsConnected] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [realtimeTrafficRate, setRealtimeTrafficRate] = useState<number[]>([]);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // 连接到真实流量监控服务
  useEffect(() => {
    // 尝试连接WebSocket
    trafficMonitor.connect();
    
    // 订阅流量数据更新
    const unsubscribe = trafficMonitor.subscribe((newData: TrafficData[]) => {
      if (newData.length > 0) {
        setIsConnected(true);
        
        // 添加新数据到store
        newData.forEach(data => addTrafficData(data));
        
        // 更新实时流量速率
        const totalBytes = newData.reduce((sum, d) => sum + d.bytesTransferred, 0);
        const rateKBps = totalBytes / 1024;
        
        setRealtimeTrafficRate(prev => {
          const newRates = [...prev, rateKBps];
          return newRates.slice(-60); // 保留最近60秒
        });
      }
    });
    
    unsubscribeRef.current = unsubscribe;
    
    // 加载历史数据
    const loadHistory = async () => {
      try {
        const history = await trafficMonitor.getHistory(100);
        if (history.length > 0) {
          setTrafficData(history);
          setIsConnected(true);
          setIsCapturing(true);
          message.success('已连接到流量监控服务');
        } else {
          // 如果没有真实数据，显示提示
          message.warning('流量监控服务已连接，但暂无数据。请确保后端服务正在运行。');
        }
      } catch (error) {
        console.error('Failed to load history:', error);
        setIsConnected(false);
        message.error('无法连接到流量监控服务，请确保后端服务已启动');
      }
    };
    
    loadHistory();
    
    // 清理函数
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      trafficMonitor.disconnect();
    };
  }, [setTrafficData, addTrafficData]);

  // 应用过滤器
  useEffect(() => {
    let filtered = [...trafficData];

    if (filters.protocol) {
      filtered = filtered.filter(item => item.protocol === filters.protocol);
    }
    if (filters.sourceIp) {
      filtered = filtered.filter(item => item.sourceIp.includes(filters.sourceIp));
    }
    if (filters.destinationIp) {
      filtered = filtered.filter(item => item.destinationIp.includes(filters.destinationIp));
    }
    if (filters.isMalicious !== '') {
      const isMalicious = filters.isMalicious === 'true';
      filtered = filtered.filter(item => item.isMalicious === isMalicious);
    }

    setFilteredData(filtered);
  }, [trafficData, filters]);

  // 流量统计
  const maliciousCount = trafficData.filter(item => item.isMalicious).length;
  const totalBytes = trafficData.reduce((sum, item) => sum + item.bytesTransferred, 0);
  const totalPackets = trafficData.reduce((sum, item) => sum + item.packetsCount, 0);

  // 实时流量图表配置
  const realTimeOption = {
    title: {
      text: '实时流量监控',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0];
        return `时间: ${data.name}<br/>流量: ${data.value.toFixed(2)} KB/s`;
      },
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 60 }, (_, i) => {
        const time = new Date(Date.now() - (59 - i) * 2000); // 每2秒一个数据点
        return `${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}:${String(time.getSeconds()).padStart(2, '0')}`;
      }),
      name: '时间',
      axisLabel: {
        rotate: 45,
        interval: 9, // 每10个点显示一个标签
      },
    },
    yAxis: {
      type: 'value',
      name: 'KB/s',
    },
    series: [
      {
        data: realtimeTrafficRate.length > 0 
          ? realtimeTrafficRate 
          : Array.from({ length: 60 }, () => 0),
        type: 'line',
        smooth: true,
        itemStyle: { color: '#1890ff' },
        areaStyle: { opacity: 0.3 },
        animation: true,
      },
    ],
  };

  // 协议分布图表配置
  const protocolData = trafficData.reduce((acc, item) => {
    acc[item.protocol] = (acc[item.protocol] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const protocolOption = {
    title: {
      text: '协议分布',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    series: [
      {
        name: '协议',
        type: 'pie',
        radius: '60%',
        data: Object.entries(protocolData).map(([protocol, count]) => ({
          value: count,
          name: protocol,
        })),
      },
    ],
  };

  // 表格列配置
  const columns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (date: Date) => formatDate(date),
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
      title: '协议',
      dataIndex: 'protocol',
      key: 'protocol',
      width: 80,
    },
    {
      title: '端口',
      dataIndex: 'port',
      key: 'port',
      width: 80,
    },
    {
      title: '字节数',
      dataIndex: 'bytesTransferred',
      key: 'bytesTransferred',
      render: (bytes: number) => `${(bytes / 1024).toFixed(2)} KB`,
      width: 100,
    },
    {
      title: '包数量',
      dataIndex: 'packetsCount',
      key: 'packetsCount',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'isMalicious',
      key: 'isMalicious',
      render: (isMalicious: boolean) => (
        <Tag color={isMalicious ? 'red' : 'green'}>
          {isMalicious ? '恶意' : '正常'}
        </Tag>
      ),
      width: 80,
    },
    {
      title: '置信度',
      dataIndex: 'confidence',
      key: 'confidence',
      render: (confidence: number) => (
        <Progress 
          percent={confidence * 100} 
          size="small" 
          status={confidence > 0.7 ? 'success' : confidence > 0.4 ? 'normal' : 'exception'}
          showInfo={false}
        />
      ),
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: TrafficData) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => handleViewDetails(record)}
          >
            详情
          </Button>
        </Space>
      ),
      width: 80,
    },
  ];

  const handleViewDetails = (record: TrafficData) => {
    // 显示流量详情模态框
    console.log('查看详情:', record);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      protocol: '',
      sourceIp: '',
      destinationIp: '',
      isMalicious: '',
    });
  };

  // 重新连接服务
  const handleReconnect = async () => {
    message.loading('正在连接流量监控服务...', 0);
    
    trafficMonitor.disconnect();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    trafficMonitor.connect();
    
    try {
      const history = await trafficMonitor.getHistory(100);
      if (history.length > 0) {
        setTrafficData(history);
        setIsConnected(true);
        setIsCapturing(true);
        message.destroy();
        message.success('已成功连接到流量监控服务');
      } else {
        message.destroy();
        message.warning('已连接，但暂无流量数据');
        setIsConnected(true);
      }
    } catch (error) {
      message.destroy();
      message.error('连接失败，请检查后端服务是否运行');
      setIsConnected(false);
    }
  };

  // 开始/停止捕获
  const toggleCapture = async () => {
    try {
      if (isCapturing) {
        await trafficMonitor.stopCapture();
        setIsCapturing(false);
        message.success('流量捕获已停止');
      } else {
        await trafficMonitor.startCapture();
        setIsCapturing(true);
        message.success('流量捕获已开始');
      }
    } catch (error) {
      message.error('操作失败');
    }
  };

  return (
    <div>
      {/* 连接状态提示 */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card size="small">
            <Space>
              <Badge 
                status={isConnected ? 'success' : 'error'} 
                text={isConnected ? '流量监控服务已连接' : '未连接到流量监控服务'} 
              />
              <Button 
                type="link" 
                size="small"
                icon={<ReloadOutlined />}
                onClick={handleReconnect}
              >
                重新连接
              </Button>
              <Button
                type={isCapturing ? 'default' : 'primary'}
                size="small"
                icon={isCapturing ? <CloseCircleOutlined /> : <CheckCircleOutlined />}
                onClick={toggleCapture}
                disabled={!isConnected}
              >
                {isCapturing ? '停止捕获' : '开始捕获'}
              </Button>
              {!isConnected && (
                <span style={{ color: '#ff4d4f', fontSize: '12px' }}>
                  请确保后端服务已启动: cd server && npm install && npm start
                </span>
              )}
            </Space>
          </Card>
        </Col>
      </Row>

      {/* 统计卡片 */}
      <Row gutter={[24, 24]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="流量统计概览" size="small">
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="总流量数"
                    value={trafficData.length}
                    prefix={<PlayCircleOutlined style={{ color: '#1890ff' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="恶意流量"
                    value={maliciousCount}
                    suffix={`/ ${trafficData.length}`}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="总字节数"
                    value={totalBytes}
                    formatter={(value) => `${((value as number) / 1024 / 1024).toFixed(2)} MB`}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="总包数量"
                    value={totalPackets}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 流量监控与分析 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="流量监控与协议分析" size="small">
            <Row gutter={[16, 16]}>
              <Col span={16}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>实时流量监控</div>
                <ReactECharts option={realTimeOption} style={{ height: '300px' }} />
              </Col>
              <Col span={8}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>协议分布</div>
                <ReactECharts option={protocolOption} style={{ height: '300px' }} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 过滤器和流量表格 */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card 
            title="流量数据列表" 
            size="small"
            extra={
              <Space>
                <Button 
                  type="primary" 
                  icon={<FilterOutlined />}
                  onClick={clearFilters}
                >
                  清除过滤
                </Button>
              </Space>
            }
          >
            {/* 过滤器 */}
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={4}>
                <Select
                  placeholder="选择协议"
                  value={filters.protocol}
                  onChange={(value) => handleFilterChange('protocol', value)}
                  style={{ width: '100%' }}
                  allowClear
                >
                  <Option value="TCP">TCP</Option>
                  <Option value="UDP">UDP</Option>
                  <Option value="HTTP">HTTP</Option>
                  <Option value="HTTPS">HTTPS</Option>
                  <Option value="DNS">DNS</Option>
                  <Option value="FTP">FTP</Option>
                </Select>
              </Col>
              <Col span={4}>
                <Search
                  placeholder="源IP"
                  value={filters.sourceIp}
                  onChange={(e) => handleFilterChange('sourceIp', e.target.value)}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col span={4}>
                <Search
                  placeholder="目标IP"
                  value={filters.destinationIp}
                  onChange={(e) => handleFilterChange('destinationIp', e.target.value)}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col span={4}>
                <Select
                  placeholder="流量类型"
                  value={filters.isMalicious}
                  onChange={(value) => handleFilterChange('isMalicious', value)}
                  style={{ width: '100%' }}
                  allowClear
                >
                  <Option value="true">恶意流量</Option>
                  <Option value="false">正常流量</Option>
                </Select>
              </Col>
            </Row>

            {/* 流量表格 */}
            <Table
              columns={columns}
              dataSource={filteredData.slice(0, 50)} // 显示最新50条
              rowKey={(record) => `${record.sourceIp}-${record.destinationIp}-${record.timestamp.getTime()}`}
              pagination={{
                pageSize: 20,
                showTotal: (total) => `共 ${total} 条记录`,
                showSizeChanger: true,
              }}
              size="small"
              scroll={{ x: 1000 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TrafficAnalysis;