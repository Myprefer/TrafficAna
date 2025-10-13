import {
  EyeOutlined,
  PlayCircleOutlined,
  SecurityScanOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Descriptions, Modal, Row, Space, Statistic, Table, Tag, Timeline } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  type Edge,
  MarkerType,
  type Node,
  Position,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useSystemStore } from '../store';
import type { AttackPathEdge, AttackPathNode, HoneypotData } from '../types';
import { formatDate, formatNumber } from '../utils';

const AttackTraceback: React.FC = () => {
  const { attackPath, setAttackPath, honeypots, setHoneypots } = useSystemStore();
  const [selectedNode, setSelectedNode] = useState<AttackPathNode | null>(null);
  const [tracebackProgress, setTracebackProgress] = useState(0);
  const [isTracing, setIsTracing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playStep, setPlayStep] = useState(0);
  const [discoveredNodes, setDiscoveredNodes] = useState<Set<string>>(new Set());
  const [discoveredEdges, setDiscoveredEdges] = useState<Set<string>>(new Set());

  // React Flow 状态
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // 转换攻击路径数据为 React Flow 格式
  const convertToFlowData = useCallback(() => {
    const flowNodes: Node[] = attackPath.nodes.map((node, index) => {
      // 根据节点类型设置不同的颜色
      const getNodeStyle = (type: string) => {
        const styleMap = {
          attacker: { bg: '#ff4d4f', border: '#cf1322' },
          victim: { bg: '#ff7a45', border: '#d4380d' },
          reflector: { bg: '#1890ff', border: '#096dd9' },
          honeypot: { bg: '#52c41a', border: '#389e0d' },
        };
        return styleMap[type as keyof typeof styleMap] || { bg: '#d9d9d9', border: '#8c8c8c' };
      };

      const style = getNodeStyle(node.type);
      
      // 计算节点位置 - 创建层次布局
      let x = 400;
      let y = 200;
      
      if (node.type === 'attacker') {
        x = 100;
        y = 200;
      } else if (node.type === 'reflector') {
        y = index === 1 ? 100 : 300;
        x = 300;
      } else if (node.type === 'victim') {
        x = 700;
        y = 200;
      } else if (node.type === 'honeypot') {
        x = 500;
        y = 350;
      }

      // 判断节点是否被发现（用于溯源动画）
      const isDiscovered = discoveredNodes.has(node.id) || !isTracing;
      const opacity = isDiscovered ? 1 : 0.3;

      return {
        id: node.id,
        type: 'default',
        position: { x, y },
        data: { 
          label: (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{node.label}</div>
              <div style={{ fontSize: '12px', marginTop: '4px' }}>{node.ip}</div>
              {node.country && <div style={{ fontSize: '10px', marginTop: '2px' }}>{node.country}</div>}
            </div>
          ),
        },
        style: {
          background: style.bg,
          color: 'white',
          border: `2px solid ${style.border}`,
          borderRadius: '8px',
          padding: '10px',
          width: 160,
          fontSize: '12px',
          opacity,
          transition: 'opacity 0.5s ease',
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      };
    });

    const flowEdges: Edge[] = attackPath.edges.map((edge) => {
      // 根据边的类型设置不同的样式
      const getEdgeStyle = (type: string) => {
        const styleMap = {
          direct: { color: '#ff4d4f', label: '直接攻击' },
          reflected: { color: '#1890ff', label: '反射攻击' },
          compromised: { color: '#52c41a', label: '已入侵' },
        };
        return styleMap[type as keyof typeof styleMap] || { color: '#d9d9d9', label: '' };
      };

      const style = getEdgeStyle(edge.type);
      const edgeId = `${edge.source}-${edge.target}`;
      
      // 判断边是否被发现（用于溯源动画）
      const isDiscovered = discoveredEdges.has(edgeId) || !isTracing;
      const shouldAnimate = isDiscovered && (isPlaying || isTracing);

      return {
        id: edgeId,
        source: edge.source,
        target: edge.target,
        label: `${style.label}\n${edge.protocol}`,
        type: 'smoothstep',
        animated: shouldAnimate,
        style: { 
          stroke: style.color, 
          strokeWidth: 2,
          opacity: isDiscovered ? 1 : 0.2,
          transition: 'opacity 0.5s ease',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: style.color,
          width: 20,
          height: 20,
        },
        labelStyle: {
          fontSize: '11px',
          fontWeight: 'bold',
          fill: style.color,
          opacity: isDiscovered ? 1 : 0.3,
        },
        labelBgStyle: {
          fill: 'white',
          fillOpacity: 0.9,
        },
      };
    });

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [attackPath.nodes, attackPath.edges, setNodes, setEdges, discoveredNodes, discoveredEdges, isTracing, isPlaying]);

  // 当攻击路径数据变化时更新 Flow 图
  useEffect(() => {
    if (attackPath.nodes.length > 0) {
      convertToFlowData();
    }
  }, [attackPath, convertToFlowData]);

  // 处理节点点击事件
  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    const attackNode = attackPath.nodes.find(n => n.id === node.id);
    if (attackNode) {
      setSelectedNode(attackNode);
    }
  }, [attackPath.nodes]);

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
    setDiscoveredNodes(new Set());
    setDiscoveredEdges(new Set());

    // 定义溯源顺序：从受害者向攻击者反向追溯
    const tracebackSequence = [
      { nodes: ['victim_1'], edges: [] },
      { nodes: ['victim_1', 'reflector_1'], edges: ['reflector_1-victim_1'] },
      { nodes: ['victim_1', 'reflector_1', 'reflector_2'], edges: ['reflector_1-victim_1', 'reflector_2-victim_1'] },
      { nodes: ['victim_1', 'reflector_1', 'reflector_2', 'attacker_1'], edges: ['reflector_1-victim_1', 'reflector_2-victim_1', 'attacker_1-reflector_1', 'attacker_1-reflector_2'] },
      { nodes: ['victim_1', 'reflector_1', 'reflector_2', 'attacker_1', 'honeypot_1'], edges: ['reflector_1-victim_1', 'reflector_2-victim_1', 'attacker_1-reflector_1', 'attacker_1-reflector_2', 'attacker_1-honeypot_1'] },
    ];

    let step = 0;
    const interval = setInterval(() => {
      if (step < tracebackSequence.length) {
        const currentStep = tracebackSequence[step];
        setDiscoveredNodes(new Set(currentStep.nodes));
        setDiscoveredEdges(new Set(currentStep.edges));
        setTracebackProgress(((step + 1) / tracebackSequence.length) * 100);
        step++;
      } else {
        clearInterval(interval);
        setIsTracing(false);
        Modal.success({
          title: '攻击溯源完成',
          content: '攻击路径已成功重构，发现DRDoS攻击模式，已定位真实攻击源。',
        });
      }
    }, 800);
  };

  // 播放攻击过程
  const handlePlayAttack = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setPlayStep(0);
      setDiscoveredNodes(new Set());
      setDiscoveredEdges(new Set());
      return;
    }

    setIsPlaying(true);
    setPlayStep(0);
    setDiscoveredNodes(new Set());
    setDiscoveredEdges(new Set());

    // 定义攻击过程：从攻击者到受害者
    const attackSequence = [
      { nodes: ['attacker_1'], edges: [] },
      { nodes: ['attacker_1', 'reflector_1', 'reflector_2'], edges: ['attacker_1-reflector_1', 'attacker_1-reflector_2'] },
      { nodes: ['attacker_1', 'reflector_1', 'reflector_2', 'honeypot_1'], edges: ['attacker_1-reflector_1', 'attacker_1-reflector_2', 'attacker_1-honeypot_1'] },
      { nodes: ['attacker_1', 'reflector_1', 'reflector_2', 'honeypot_1', 'victim_1'], edges: ['attacker_1-reflector_1', 'attacker_1-reflector_2', 'attacker_1-honeypot_1', 'reflector_1-victim_1', 'reflector_2-victim_1'] },
    ];

    let step = 0;
    const interval = setInterval(() => {
      if (step < attackSequence.length) {
        const currentStep = attackSequence[step];
        setDiscoveredNodes(new Set(currentStep.nodes));
        setDiscoveredEdges(new Set(currentStep.edges));
        setPlayStep(step + 1);
        step++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsPlaying(false);
          setPlayStep(0);
          // 播放结束后显示所有节点和边
          setDiscoveredNodes(new Set(attackPath.nodes.map(n => n.id)));
          setDiscoveredEdges(new Set(attackPath.edges.map(e => `${e.source}-${e.target}`)));
        }, 1000);
      }
    }, 1000);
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
            <div style={{ height: '500px', border: '1px solid #d9d9d9', borderRadius: '8px' }}>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeClick={onNodeClick}
                fitView
                attributionPosition="bottom-right"
              >
                <Background />
                <Controls />
              </ReactFlow>
            </div>
            <Space style={{ marginTop: 16 }}>
              <Button
                type="primary"
                icon={<ShareAltOutlined />}
                onClick={handleStartTraceback}
                loading={isTracing}
                disabled={isTracing || isPlaying}
              >
                {isTracing ? '溯源中...' : '启动攻击溯源'}
              </Button>
              <Button 
                icon={<PlayCircleOutlined />}
                onClick={handlePlayAttack}
                disabled={isTracing}
                type={isPlaying ? 'default' : 'primary'}
                danger={isPlaying}
              >
                {isPlaying ? '停止播放' : '播放攻击过程'}
              </Button>
            </Space>
            {tracebackProgress > 0 && isTracing && (
              <div style={{ marginTop: 16 }}>
                <div>溯源进度: {Math.round(tracebackProgress)}%</div>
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
            {isPlaying && (
              <div style={{ marginTop: 16 }}>
                <Tag color="processing">正在播放攻击过程动画 - 步骤 {playStep}/4</Tag>
              </div>
            )}
          </Card>
        </Col>
        <Col span={6}>
          <Card title="溯源证据" size="small">
            <Timeline>
              <Timeline.Item 
                color={discoveredNodes.has('victim_1') ? 'blue' : 'gray'}
              >
                <div style={{ fontWeight: 'bold' }}>检测受害节点</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  识别受害者IP: 192.168.1.10
                </div>
              </Timeline.Item>
              <Timeline.Item 
                color={discoveredNodes.has('reflector_1') || discoveredNodes.has('reflector_2') ? 'cyan' : 'gray'}
              >
                <div style={{ fontWeight: 'bold' }}>发现反射节点</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  追溯到反射放大服务器
                </div>
              </Timeline.Item>
              <Timeline.Item 
                color={discoveredNodes.has('attacker_1') ? 'orange' : 'gray'}
              >
                <div style={{ fontWeight: 'bold' }}>动态概率包标记</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  TTL域计算重构路径，定位攻击源
                </div>
              </Timeline.Item>
              <Timeline.Item 
                color={discoveredNodes.has('honeypot_1') ? 'green' : 'gray'}
              >
                <div style={{ fontWeight: 'bold' }}>诱饵系统确认</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  高交互诱饵成功捕获，诱捕成功率99.2%
                </div>
              </Timeline.Item>
              <Timeline.Item 
                color={discoveredNodes.size >= 5 ? 'red' : 'gray'}
              >
                <div style={{ fontWeight: 'bold' }}>溯源完成</div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {discoveredNodes.size >= 5 ? '✓ 攻击路径已完整重构' : '等待溯源完成...'}
                </div>
              </Timeline.Item>
            </Timeline>
          </Card>
        </Col>
      </Row>

      {/* 攻击路径分析和诱饵管理 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="攻击溯源分析" size="small">
            {/* 统计信息 */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="发现攻击路径"
                    value={attackPath.edges.length}
                    suffix="条"
                    prefix={<ShareAltOutlined style={{ color: '#1890ff' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="活跃诱饵系统"
                    value={honeypots.filter(h => h.status === 'active').length}
                    suffix={`/ ${honeypots.length}`}
                    prefix={<SecurityScanOutlined style={{ color: '#52c41a' }} />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="平均驻留时间"
                    value={8.3}
                    suffix="分钟"
                    precision={1}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center' }}>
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

            {/* 攻击路径节点和诱饵系统表格 */}
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>攻击路径节点</div>
                <Table
                  columns={pathColumns}
                  dataSource={attackPath.nodes}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              </Col>
              <Col span={12}>
                <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '14px' }}>诱饵系统管理</div>
                <Table
                  columns={honeypotColumns}
                  dataSource={honeypots}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  scroll={{ x: 600 }}
                />
              </Col>
            </Row>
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