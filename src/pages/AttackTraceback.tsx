import {
    EyeOutlined,
    NodeIndexOutlined,
    PlayCircleOutlined,
    SecurityScanOutlined,
    ShareAltOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Descriptions, Modal, Row, Space, Statistic, Table, Tag, Timeline } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { useSystemStore } from '../store';
import type { AttackPathEdge, AttackPathNode, HoneypotData } from '../types';
import { formatDate, formatNumber } from '../utils';

const AttackTraceback: React.FC = () => {
  const { attackPath, setAttackPath, honeypots, setHoneypots } = useSystemStore();
  const [selectedNode, setSelectedNode] = useState<AttackPathNode | null>(null);
  const [tracebackProgress, setTracebackProgress] = useState(0);
  const [isTracing, setIsTracing] = useState(false);
  const graphRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 初始化攻击路径数据
    const initAttackPath = () => {
      const nodes: AttackPathNode[] = [
        {
          id: 'attacker_1',
          ip: '45.148.10.78',
          type: 'attacker',
          label: '攻击者',
          country: '俄罗斯',
        },
        {
          id: 'reflector_1',
          ip: '203.195.147.89',
          type: 'reflector',
          label: '反射节点1',
          country: '中国',
        },
        {
          id: 'reflector_2',
          ip: '185.220.101.23',
          type: 'reflector',
          label: '反射节点2',
          country: '美国',
        },
        {
          id: 'honeypot_1',
          ip: '192.168.1.100',
          type: 'honeypot',
          label: '诱饵系统',
        },
        {
          id: 'victim_1',
          ip: '192.168.1.10',
          type: 'victim',
          label: '受害者',
        },
      ];

      const edges: AttackPathEdge[] = [
        {
          source: 'attacker_1',
          target: 'reflector_1',
          type: 'direct',
          weight: 0.8,
          protocol: 'UDP',
        },
        {
          source: 'reflector_1',
          target: 'victim_1',
          type: 'reflected',
          weight: 0.9,
          protocol: 'UDP',
        },
        {
          source: 'attacker_1',
          target: 'reflector_2',
          type: 'direct',
          weight: 0.6,
          protocol: 'TCP',
        },
        {
          source: 'reflector_2',
          target: 'victim_1',
          type: 'reflected',
          weight: 0.7,
          protocol: 'TCP',
        },
        {
          source: 'attacker_1',
          target: 'honeypot_1',
          type: 'compromised',
          weight: 0.95,
          protocol: 'HTTP',
        },
      ];

      setAttackPath(nodes, edges);
    };

    // 初始化诱饵系统数据
    const initHoneypots = () => {
      const mockHoneypots: HoneypotData[] = [
        {
          id: 'honeypot_1',
          name: '高交互SSH诱饵',
          type: 'high-interaction',
          status: 'active',
          interactions: 15,
          averageDwellTime: 8.3,
          lastInteraction: new Date(Date.now() - 30 * 60 * 1000),
          location: '192.168.1.100',
        },
        {
          id: 'honeypot_2',
          name: '低交互Web诱饵',
          type: 'low-interaction',
          status: 'active',
          interactions: 32,
          averageDwellTime: 2.1,
          lastInteraction: new Date(Date.now() - 5 * 60 * 1000),
          location: '192.168.1.101',
        },
        {
          id: 'honeypot_3',
          name: 'FTP诱饵系统',
          type: 'high-interaction',
          status: 'inactive',
          interactions: 8,
          averageDwellTime: 5.7,
          lastInteraction: new Date(Date.now() - 2 * 60 * 60 * 1000),
          location: '192.168.1.102',
        },
      ];
      setHoneypots(mockHoneypots);
    };

    initAttackPath();
    initHoneypots();
  }, [setAttackPath, setHoneypots]);

  // 模拟攻击路径重构
  const handleStartTraceback = () => {
    setIsTracing(true);
    setTracebackProgress(0);

    const interval = setInterval(() => {
      setTracebackProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsTracing(false);
          Modal.success({
            title: '攻击溯源完成',
            content: '攻击路径已成功重构，发现DRDoS攻击模式，已定位真实攻击源。',
          });
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  // 攻击路径表格列配置
  const pathColumns = [
    {
      title: '节点ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
    },
    {
      title: 'IP地址',
      dataIndex: 'ip',
      key: 'ip',
      width: 150,
    },
    {
      title: '节点类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const typeMap = {
          attacker: { color: 'red', text: '攻击者' },
          victim: { color: 'orange', text: '受害者' },
          reflector: { color: 'blue', text: '反射节点' },
          honeypot: { color: 'green', text: '诱饵系统' },
        };
        const config = typeMap[type as keyof typeof typeMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
      width: 120,
    },
    {
      title: '地理位置',
      dataIndex: 'country',
      key: 'country',
      width: 100,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: AttackPathNode) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => setSelectedNode(record)}
          size="small"
        >
          详情
        </Button>
      ),
      width: 80,
    },
  ];

  // 诱饵系统表格列配置
  const honeypotColumns = [
    {
      title: '诱饵名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'high-interaction' ? 'red' : 'blue'}>
          {type === 'high-interaction' ? '高交互' : '低交互'}
        </Tag>
      ),
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '非活跃'}
        </Tag>
      ),
      width: 100,
    },
    {
      title: '交互次数',
      dataIndex: 'interactions',
      key: 'interactions',
      width: 100,
    },
    {
      title: '平均驻留时间',
      dataIndex: 'averageDwellTime',
      key: 'averageDwellTime',
      render: (time: number) => `${formatNumber(time)} 分钟`,
      width: 120,
    },
    {
      title: '最后交互',
      dataIndex: 'lastInteraction',
      key: 'lastInteraction',
      render: (date: Date) => formatDate(date),
      width: 150,
    },
  ];

  return (
    <div>
      {/* 溯源控制面板 */}
      <Row gutter={[24, 24]}>
        <Col span={18}>
          <Card title="攻击路径重构视图" size="small">
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div
                ref={graphRef}
                style={{
                  height: '400px',
                  border: '2px dashed #d9d9d9',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  background: '#fafafa',
                }}
              >
                <NodeIndexOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                <h3>攻击路径关系图</h3>
                <p style={{ color: '#666', marginBottom: 24 }}>
                  显示攻击者 → 反射节点 → 受害者的完整路径
                </p>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(3, 1fr)', 
                  gap: '20px',
                  width: '100%',
                  maxWidth: '600px',
                }}>
                  {attackPath.nodes.map((node) => (
                    <div key={node.id} style={{
                      padding: '12px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '8px',
                      background: 'white',
                      textAlign: 'center',
                      cursor: 'pointer',
                    }} onClick={() => setSelectedNode(node)}>
                      <div style={{ fontWeight: 'bold', color: '#1890ff' }}>{node.label}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{node.ip}</div>
                      <div style={{ fontSize: '10px', color: '#999' }}>{node.country}</div>
                    </div>
                  ))}
                </div>
                {tracebackProgress > 0 && (
                  <div style={{ marginTop: 20, width: '100%', maxWidth: '400px' }}>
                    <div>溯源进度: {tracebackProgress}%</div>
                    <div style={{ 
                      width: '100%', 
                      height: '8px', 
                      background: '#f0f0f0', 
                      borderRadius: '4px',
                      marginTop: '8px',
                    }}>
                      <div style={{
                        width: `${tracebackProgress}%`,
                        height: '100%',
                        background: '#1890ff',
                        borderRadius: '4px',
                        transition: 'width 0.3s ease',
                      }} />
                    </div>
                  </div>
                )}
              </div>
              <Space style={{ marginTop: 16 }}>
                <Button
                  type="primary"
                  icon={<ShareAltOutlined />}
                  onClick={handleStartTraceback}
                  loading={isTracing}
                  disabled={isTracing}
                >
                  {isTracing ? '溯源中...' : '启动攻击溯源'}
                </Button>
                <Button icon={<PlayCircleOutlined />}>
                  播放攻击过程
                </Button>
              </Space>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card title="溯源证据" size="small">
            <Timeline>
              <Timeline.Item color="blue">
                <div style={{ fontWeight: 'bold' }}>动态概率包标记</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  TTL域计算重构路径，算法复杂度降低30%
                </div>
              </Timeline.Item>
              <Timeline.Item color="green">
                <div style={{ fontWeight: 'bold' }}>诱饵系统确认</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  高交互诱饵成功捕获，诱捕成功率99.2%
                </div>
              </Timeline.Item>
              <Timeline.Item color="orange">
                <div style={{ fontWeight: 'bold' }}>反射放大检测</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  发现DRDoS攻击模式，放大倍数1200:1
                </div>
              </Timeline.Item>
              <Timeline.Item color="red">
                <div style={{ fontWeight: 'bold' }}>真实源定位</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  通过多跳分析定位真实攻击源
                </div>
              </Timeline.Item>
            </Timeline>
          </Card>
        </Col>
      </Row>

      {/* 统计信息 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="发现攻击路径"
              value={attackPath.edges.length}
              suffix="条"
              prefix={<ShareAltOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="活跃诱饵系统"
              value={honeypots.filter(h => h.status === 'active').length}
              suffix={`/ ${honeypots.length}`}
              prefix={<SecurityScanOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均驻留时间"
              value={8.3}
              suffix="分钟"
              precision={1}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="溯源成功率"
              value={95.8}
              suffix="%"
              precision={1}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 攻击路径详情和诱饵管理 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={12}>
          <Card title="攻击路径节点" size="small">
            <Table
              columns={pathColumns}
              dataSource={attackPath.nodes}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="诱饵系统管理" size="small">
            <Table
              columns={honeypotColumns}
              dataSource={honeypots}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: 600 }}
            />
          </Card>
        </Col>
      </Row>

      {/* 节点详情模态框 */}
      <Modal
        title={`节点详情 - ${selectedNode?.label}`}
        open={!!selectedNode}
        onCancel={() => setSelectedNode(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedNode(null)}>
            关闭
          </Button>,
        ]}
      >
        {selectedNode && (
          <Descriptions column={1} size="small">
            <Descriptions.Item label="节点ID">{selectedNode.id}</Descriptions.Item>
            <Descriptions.Item label="IP地址">{selectedNode.ip}</Descriptions.Item>
            <Descriptions.Item label="节点类型">
              <Tag color={
                selectedNode.type === 'attacker' ? 'red' :
                selectedNode.type === 'victim' ? 'orange' :
                selectedNode.type === 'reflector' ? 'blue' : 'green'
              }>
                {selectedNode.type === 'attacker' ? '攻击者' :
                 selectedNode.type === 'victim' ? '受害者' :
                 selectedNode.type === 'reflector' ? '反射节点' : '诱饵系统'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="地理位置">{selectedNode.country || '本地网络'}</Descriptions.Item>
            <Descriptions.Item label="标签">{selectedNode.label}</Descriptions.Item>
            {selectedNode.type === 'attacker' && (
              <>
                <Descriptions.Item label="威胁等级">高危</Descriptions.Item>
                <Descriptions.Item label="攻击手法">DRDoS反射放大攻击</Descriptions.Item>
                <Descriptions.Item label="活跃时间">过去24小时</Descriptions.Item>
              </>
            )}
            {selectedNode.type === 'honeypot' && (
              <>
                <Descriptions.Item label="诱饵类型">高交互SSH诱饵</Descriptions.Item>
                <Descriptions.Item label="捕获次数">15次</Descriptions.Item>
                <Descriptions.Item label="平均驻留">8.3分钟</Descriptions.Item>
              </>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default AttackTraceback;