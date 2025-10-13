import {
  ExclamationCircleOutlined,
  RocketOutlined,
  SafetyCertificateOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { Card, Col, Progress, Row, Space, Spin, Statistic, Table, Tag } from 'antd';
import * as echarts from 'echarts';
import ReactECharts from 'echarts-for-react';
import React, { useEffect, useState } from 'react';
import { useSystemStore } from '../store';
import type { GeoLocation, ModelStatus } from '../types';
import { calculateAttackStats, formatDate, generateMockData, getSeverityColor } from '../utils';

const Dashboard: React.FC = () => {
  const {
    metrics,
    events,
    setEvents,
    attackStats,
    setAttackStats,
    models,
    setModels,
    geoData,
    setGeoData,
  } = useSystemStore();

  const [loading, setLoading] = useState(true);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    // 加载世界地图数据
    const loadWorldMap = async () => {
      try {
        const response = await fetch('/data/geo/world.json');
        const worldGeoData = await response.json();
        echarts.registerMap('world', worldGeoData);
        setMapLoaded(true);
      } catch (error) {
        console.error('Failed to load world map data:', error);
        setMapLoaded(false);
      }
    };

    loadWorldMap();
  }, []);

  useEffect(() => {
    // 初始化模拟数据
    const initData = async () => {
      setLoading(true);
      
      // 生成安全事件数据
      const mockEvents = generateMockData();
      setEvents(mockEvents);
      setAttackStats(calculateAttackStats(mockEvents));

      // 生成模型状态数据
      const mockModels: ModelStatus[] = [
        {
          id: 'cnn-1',
          name: 'CNN卷积网络',
          type: 'CNN',
          status: 'online',
          accuracy: 96.5,
          lastUpdate: new Date(),
        },
        {
          id: 'lstm-1',
          name: 'LSTM时序模型',
          type: 'LSTM',
          status: 'online',
          accuracy: 94.2,
          lastUpdate: new Date(),
        },
        {
          id: 'transformer-1',
          name: 'CNN-Transformer混合',
          type: 'CNN-Transformer',
          status: 'warning',
          accuracy: 98.1,
          lastUpdate: new Date(),
        },
      ];
      setModels(mockModels);

      // 生成地理位置数据
      const mockGeoData: GeoLocation[] = [
        { country: '中国', city: '北京', lat: 39.9042, lng: 116.4074, ip: '203.195.147.89', attackCount: 45 },
        { country: '美国', city: '纽约', lat: 40.7128, lng: -74.0060, ip: '185.220.101.23', attackCount: 32 },
        { country: '俄罗斯', city: '莫斯科', lat: 55.7558, lng: 37.6173, ip: '45.148.10.78', attackCount: 28 },
        { country: '德国', city: '柏林', lat: 52.5200, lng: 13.4050, ip: '91.219.237.229', attackCount: 15 },
      ];
      setGeoData(mockGeoData);

      setLoading(false);
    };

    initData();
  }, [setEvents, setAttackStats, setModels, setGeoData]);

  // 实时吞吐量图表配置
  const throughputOption = {
    title: {
      text: '实时吞吐量',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    },
    yAxis: {
      type: 'value',
      name: 'Mfps',
    },
    series: [
      {
        data: Array.from({ length: 24 }, () => Math.random() * 10 + 5),
        type: 'line',
        smooth: true,
        itemStyle: { color: '#1890ff' },
        areaStyle: { opacity: 0.3 },
      },
    ],
  };

  // 攻击类型分布图表配置
  const attackTypeOption = {
    title: {
      text: '攻击类型分布',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    series: [
      {
        name: '攻击类型',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '60%'],
        data: [
          { value: 35, name: 'HTTP/2 DoS', itemStyle: { color: '#ff4d4f' } },
          { value: 25, name: '加密恶意流量', itemStyle: { color: '#ff7a45' } },
          { value: 20, name: 'APT攻击', itemStyle: { color: '#ffa940' } },
          { value: 12, name: 'DDoS攻击', itemStyle: { color: '#52c41a' } },
          { value: 8, name: '其他', itemStyle: { color: '#722ed1' } },
        ],
      },
    ],
  };

  // 地理分布图表配置
  const geoOption = {
    title: {
      text: '攻击来源地理分布',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        if (params.seriesType === 'effectScatter') {
          return `${params.data[3]}<br/>攻击次数: ${params.data[2]}`;
        }
        return params.name;
      },
    },
    geo: {
      map: 'world',
      roam: true,
      itemStyle: {
        areaColor: '#e6f7ff',
        borderColor: '#91d5ff',
        borderWidth: 0.5,
      },
      emphasis: {
        itemStyle: {
          areaColor: '#bae7ff',
        },
      },
      zoom: 1.2,
      center: [0, 20],
    },
    series: [
      {
        name: '攻击次数',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: geoData.map(item => [item.lng, item.lat, item.attackCount, item.country]),
        symbolSize: (val: number[]) => Math.max(val[2] / 2, 8),
        rippleEffect: { 
          brushType: 'stroke',
          scale: 2.5,
          period: 4,
        },
        hoverAnimation: true,
        itemStyle: {
          color: '#ff4d4f',
          shadowBlur: 10,
          shadowColor: 'rgba(255, 77, 79, 0.5)',
        },
        showEffectOn: 'render',
      },
    ],
  };

  // 最新事件表格列配置
  const eventColumns = [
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
      render: (status: string) => (
        <Tag color={status === 'resolved' ? 'green' : status === 'investigating' ? 'orange' : 'red'}>
          {status === 'new' ? '新' : status === 'investigating' ? '调查中' : '已解决'}
        </Tag>
      ),
      width: 100,
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" tip="加载数据中..." />
      </div>
    );
  }

  return (
    <div>
      {/* 关键性能指标 */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="系统关键性能指标" size="small">
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="实时吞吐量"
                    value={metrics.throughput}
                    precision={2}
                    suffix="Mfps"
                    prefix={<RocketOutlined style={{ color: '#1890ff' }} />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                    带宽: {metrics.bandwidth} Gbps
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="CPU引擎负载"
                    value={metrics.cpuUsage}
                    suffix="%"
                    prefix={<TrophyOutlined style={{ color: '#722ed1' }} />}
                    valueStyle={{ color: metrics.cpuUsage > 2000 ? '#ff4d4f' : '#722ed1' }}
                  />
                  <Progress 
                    percent={Math.min(metrics.engineLoad, 100)} 
                    size="small" 
                    status={metrics.engineLoad > 90 ? 'exception' : 'normal'}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="合法流量通过率"
                    value={metrics.legalTrafficRate}
                    precision={1}
                    suffix="%"
                    prefix={<SafetyCertificateOutlined style={{ color: '#52c41a' }} />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                  <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                    目标值: 92%
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="误报率"
                    value={metrics.falsePositiveRate}
                    precision={2}
                    suffix="%"
                    prefix={<ExclamationCircleOutlined style={{ color: '#faad14' }} />}
                    valueStyle={{ color: '#faad14' }}
                  />
                  <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                    漏报率: {metrics.falseNegativeRate}%
                  </div>
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 实时监控和威胁分析 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="实时监控与威胁分析" size="small">
            <Row gutter={[16, 16]}>
              {/* 告警统计 */}
              <Col span={6}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>安全告警统计</div>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>总计:</span>
                    <span style={{ fontWeight: 'bold', fontSize: 16 }}>{attackStats.total}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>严重:</span>
                    <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>{attackStats.critical}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>高:</span>
                    <span style={{ color: '#ff7a45', fontWeight: 'bold' }}>{attackStats.high}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>中:</span>
                    <span style={{ color: '#ffa940', fontWeight: 'bold' }}>{attackStats.medium}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>低:</span>
                    <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{attackStats.low}</span>
                  </div>
                </Space>
              </Col>

              {/* 实时吞吐量图表 */}
              <Col span={9}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>24小时吞吐量趋势</div>
                <ReactECharts option={throughputOption} style={{ height: '250px' }} />
              </Col>

              {/* 攻击类型分布 */}
              <Col span={9}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>攻击类型分布</div>
                <ReactECharts option={attackTypeOption} style={{ height: '250px' }} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 模型状态和地理分布 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="模型状态与攻击来源分析" size="small">
            <Row gutter={[16, 16]}>
              {/* 模型状态 */}
              <Col span={8}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>神经网络模型状态</div>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {models.map((model) => (
                    <div key={model.id} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '8px 0',
                      borderBottom: '1px solid #f0f0f0'
                    }}>
                      <div>
                        <div style={{ fontWeight: 'bold' }}>{model.name}</div>
                        <div style={{ fontSize: 12, color: '#666' }}>
                          准确率: {model.accuracy}%
                        </div>
                      </div>
                      <Tag color={model.status === 'online' ? 'green' : model.status === 'warning' ? 'orange' : 'red'}>
                        {model.status === 'online' ? '在线' : model.status === 'warning' ? '警告' : '离线'}
                      </Tag>
                    </div>
                  ))}
                </Space>
              </Col>

              {/* 地理分布图 */}
              <Col span={16}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>攻击来源地理分布</div>
                {mapLoaded ? (
                  <ReactECharts option={geoOption} style={{ height: '300px' }} />
                ) : (
                  <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Spin tip="加载地图数据中..." />
                  </div>
                )}
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 最新安全事件 */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="最新安全事件" size="small">
            <Table
              columns={eventColumns}
              dataSource={events.slice(0, 10)}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: 800 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;