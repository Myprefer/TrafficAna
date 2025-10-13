import { EyeOutlined, FilterOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { Button, Card, Col, Input, Progress, Row, Select, Space, Statistic, Table, Tag } from 'antd';
import ReactECharts from 'echarts-for-react';
import React, { useEffect, useState } from 'react';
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

  // 模拟实时数据流
  useEffect(() => {
    const generateTrafficData = (): TrafficData => {
      const protocols = ['TCP', 'UDP', 'HTTP', 'HTTPS', 'DNS', 'FTP'];
      const sourceIps = [
        '192.168.1.100', '10.0.0.50', '172.16.0.20', 
        '203.195.147.89', '185.220.101.23', '45.148.10.78'
      ];
      const destinationIps = [
        '192.168.1.10', '192.168.1.20', '10.0.0.100', 
        '172.16.0.10', '203.195.147.10'
      ];
      const ports = [80, 443, 22, 21, 53, 25, 110, 993, 995];

      const isMalicious = Math.random() < 0.15; // 15%的恶意流量
      
      return {
        timestamp: new Date(),
        sourceIp: sourceIps[Math.floor(Math.random() * sourceIps.length)],
        destinationIp: destinationIps[Math.floor(Math.random() * destinationIps.length)],
        protocol: protocols[Math.floor(Math.random() * protocols.length)],
        port: ports[Math.floor(Math.random() * ports.length)],
        bytesTransferred: Math.floor(Math.random() * 10000) + 100,
        packetsCount: Math.floor(Math.random() * 100) + 1,
        isMalicious,
        confidence: isMalicious ? Math.random() * 0.4 + 0.6 : Math.random() * 0.3 + 0.1,
      };
    };

    // 初始化数据
    const initialData = Array.from({ length: 100 }, generateTrafficData);
    setTrafficData(initialData);

    // 每2秒添加新数据
    const interval = setInterval(() => {
      addTrafficData(generateTrafficData());
    }, 2000);

    return () => clearInterval(interval);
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
        return `时间: ${data.name}<br/>流量: ${data.value} KB/s`;
      },
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 60 }, (_, i) => {
        const time = new Date(Date.now() - (59 - i) * 1000);
        return time.getSeconds();
      }),
      name: '时间 (秒)',
    },
    yAxis: {
      type: 'value',
      name: 'KB/s',
    },
    series: [
      {
        data: Array.from({ length: 60 }, () => Math.random() * 1000 + 200),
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

  return (
    <div>
      {/* 统计卡片 */}
      <Row gutter={[24, 24]}>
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