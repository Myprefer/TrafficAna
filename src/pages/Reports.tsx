import {
    AuditOutlined,
    BarChartOutlined,
    CalendarOutlined,
    DownloadOutlined,
    FileTextOutlined,
    PrinterOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, DatePicker, Row, Select, Space, Statistic, Table, Tag, Timeline } from 'antd';
import ReactECharts from 'echarts-for-react';
import React, { useState } from 'react';
import { useSystemStore } from '../store';
import type { ReportData } from '../types';
import { formatDate } from '../utils';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface AuditLog {
  id: string;
  timestamp: Date;
  user: string;
  action: string;
  target: string;
  result: 'success' | 'failed';
  details: string;
}

const Reports: React.FC = () => {
  const { events } = useSystemStore();
  const [reportPeriod, setReportPeriod] = useState<[any, any] | null>(null);
  const [reportType, setReportType] = useState('security');
  const [auditLogs] = useState<AuditLog[]>([
    {
      id: 'audit_1',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      user: '管理员',
      action: '修改缓解策略',
      target: '高频连接限制',
      result: 'success',
      details: '调整连接频率阈值从100/秒到50/秒',
    },
    {
      id: 'audit_2',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      user: '安全分析师',
      action: 'IP阻断',
      target: '45.148.10.78',
      result: 'success',
      details: '手动阻断可疑IP地址24小时',
    },
    {
      id: 'audit_3',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      user: '系统',
      action: '自动缓解',
      target: 'DDoS攻击',
      result: 'success',
      details: '基于DDPG算法执行自动限速策略',
    },
    {
      id: 'audit_4',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      user: '管理员',
      action: '模型部署',
      target: 'CNN-Transformer混合架构',
      result: 'success',
      details: '成功部署新的深度学习检测模型',
    },
    {
      id: 'audit_5',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      user: '安全分析师',
      action: '事件处置',
      target: 'event_15',
      result: 'success',
      details: '将安全事件状态更新为已解决',
    },
  ]);

  // 生成报告数据
  const generateReportData = (): ReportData => {
    const now = new Date();
    const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 过去7天
    
    const periodEvents = events.filter(event => 
      event.timestamp >= start && event.timestamp <= now
    );

    const attackTypeCounts = periodEvents.reduce((acc, event) => {
      acc[event.attackType] = (acc[event.attackType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      period: { start, end: now },
      totalEvents: periodEvents.length,
      resolvedEvents: periodEvents.filter(e => e.status === 'resolved').length,
      topAttackTypes: Object.entries(attackTypeCounts)
        .map(([type, count]) => ({ type, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
      systemEffectiveness: {
        detectionRate: 98.5,
        responseTime: 2.3, // 分钟
        mitigationSuccess: 94.2,
      },
    };
  };

  const reportData = generateReportData();

  // 攻击趋势图表配置
  const trendOption = {
    title: {
      text: '7天攻击趋势',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return `${date.getMonth() + 1}/${date.getDate()}`;
      }),
    },
    yAxis: {
      type: 'value',
      name: '事件数量',
    },
    series: [
      {
        name: '攻击事件',
        type: 'line',
        data: [12, 8, 15, 22, 18, 11, 9],
        itemStyle: { color: '#ff4d4f' },
        areaStyle: { opacity: 0.3 },
      },
      {
        name: '已处置',
        type: 'line',
        data: [10, 7, 13, 20, 16, 10, 8],
        itemStyle: { color: '#52c41a' },
        areaStyle: { opacity: 0.3 },
      },
    ],
  };

  // 系统效能图表配置
  const effectivenessOption = {
    title: {
      text: '系统效能指标',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      formatter: '{a} <br/>{b}: {c}%',
    },
    series: [
      {
        name: '效能指标',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '60%'],
        data: [
          { 
            value: reportData.systemEffectiveness.detectionRate, 
            name: '检测率', 
            itemStyle: { color: '#1890ff' } 
          },
          { 
            value: reportData.systemEffectiveness.mitigationSuccess, 
            name: '缓解成功率', 
            itemStyle: { color: '#52c41a' } 
          },
          { 
            value: 100 - reportData.systemEffectiveness.detectionRate, 
            name: '漏检', 
            itemStyle: { color: '#ff4d4f' } 
          },
        ],
      },
    ],
  };

  // 审计日志表格列配置
  const auditColumns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (date: Date) => formatDate(date),
      width: 150,
    },
    {
      title: '用户',
      dataIndex: 'user',
      key: 'user',
      width: 120,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 120,
    },
    {
      title: '目标',
      dataIndex: 'target',
      key: 'target',
      width: 150,
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      render: (result: string) => (
        <Tag color={result === 'success' ? 'green' : 'red'}>
          {result === 'success' ? '成功' : '失败'}
        </Tag>
      ),
      width: 80,
    },
    {
      title: '详情',
      dataIndex: 'details',
      key: 'details',
    },
  ];

  const handleGenerateReport = () => {
    // 模拟报告生成
    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* 报告生成控制 */}
      <Card title="报告生成" size="small" style={{ marginBottom: 24 }}>
        <Space size="large">
          <div>
            <span style={{ marginRight: 8 }}>报告类型:</span>
            <Select
              value={reportType}
              onChange={setReportType}
              style={{ width: 150 }}
            >
              <Option value="security">安全报告</Option>
              <Option value="performance">性能报告</Option>
              <Option value="compliance">合规报告</Option>
            </Select>
          </div>
          <div>
            <span style={{ marginRight: 8 }}>时间范围:</span>
            <RangePicker
              value={reportPeriod}
              onChange={setReportPeriod}
              style={{ width: 250 }}
            />
          </div>
          <Button
            type="primary"
            icon={<FileTextOutlined />}
            onClick={handleGenerateReport}
          >
            生成报告
          </Button>
          <Button icon={<PrinterOutlined />}>
            打印报告
          </Button>
        </Space>
      </Card>

      {/* 报告概览 */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="报告概览统计" size="small">
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="总事件数"
                    value={reportData.totalEvents}
                    prefix={<BarChartOutlined style={{ color: '#1890ff' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="已处置事件"
                    value={reportData.resolvedEvents}
                    suffix={`/ ${reportData.totalEvents}`}
                    prefix={<AuditOutlined style={{ color: '#52c41a' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="平均响应时间"
                    value={reportData.systemEffectiveness.responseTime}
                    suffix="分钟"
                    precision={1}
                    prefix={<CalendarOutlined style={{ color: '#faad14' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="检测率"
                    value={reportData.systemEffectiveness.detectionRate}
                    suffix="%"
                    precision={1}
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 综合分析 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="攻击趋势与系统效能分析" size="small">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>攻击趋势分析</div>
                <ReactECharts option={trendOption} style={{ height: '300px' }} />
              </Col>
              <Col span={12}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>系统效能分析</div>
                <ReactECharts option={effectivenessOption} style={{ height: '300px' }} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 详细统计 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="攻击类型统计与系统性能" size="small">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>攻击类型统计</div>
                <Timeline>
                  {reportData.topAttackTypes.map((item, index) => (
                    <Timeline.Item
                      key={item.type}
                      color={index === 0 ? 'red' : index === 1 ? 'orange' : 'blue'}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold' }}>{item.type}</span>
                        <span>{item.count} 次</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        占总攻击事件的 {((item.count / reportData.totalEvents) * 100).toFixed(1)}%
                      </div>
                    </Timeline.Item>
                  ))}
                </Timeline>
              </Col>
              <Col span={12}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>系统性能摘要</div>
                <div style={{ padding: '16px 0' }}>
                  <Row gutter={[16, 16]}>
                    <Col span={12}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
                          {reportData.systemEffectiveness.detectionRate}%
                        </div>
                        <div style={{ color: '#666' }}>检测率</div>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>
                          {reportData.systemEffectiveness.mitigationSuccess}%
                        </div>
                        <div style={{ color: '#666' }}>缓解成功率</div>
                      </div>
                    </Col>
                    <Col span={24}>
                      <div style={{ textAlign: 'center', marginTop: 16 }}>
                        <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#faad14' }}>
                          {reportData.systemEffectiveness.responseTime} 分钟
                        </div>
                        <div style={{ color: '#666' }}>平均响应时间</div>
                      </div>
                    </Col>
                  </Row>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 操作审计日志 */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card
            title="操作审计日志"
            size="small"
            extra={
              <Button icon={<DownloadOutlined />}>
                导出日志
              </Button>
            }
          >
            <Table
              columns={auditColumns}
              dataSource={auditLogs}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Reports;