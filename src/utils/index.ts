import type {
    AttackStats,
    GeoLocation,
    HoneypotData,
    MitigationStrategy,
    ModelStatus,
    SecurityEvent,
    SystemMetrics,
    TrafficData
} from '../types';

// 生成安全事件数据
export const generateSecurityEvents = (): SecurityEvent[] => {
  const attackTypes = [
    'HTTP/2 DoS',
    '加密恶意流量',
    'APT攻击',
    'DDoS攻击',
    '端口扫描',
    'SQL注入',
    '恶意软件通信',
    '暴力破解',
  ];

  const sourceIps = [
    '192.168.1.100',
    '10.0.0.50',
    '172.16.0.20',
    '203.195.147.89',
    '185.220.101.23',
    '45.148.10.78',
    '91.219.237.229',
    '213.109.162.85',
  ];

  const destinationIps = [
    '192.168.1.10',
    '192.168.1.20',
    '10.0.0.100',
    '172.16.0.10',
    '203.195.147.10',
  ];

  const detectionModels = [
    'CNN卷积网络',
    'LSTM时序模型',
    'GRU门控循环',
    'CNN-Transformer混合架构',
    '3D卷积网络',
    'Siamese网络',
  ];

  const severities: Array<'critical' | 'high' | 'medium' | 'low'> = [
    'critical',
    'high',
    'medium',
    'low',
  ];

  const events: SecurityEvent[] = [];

  for (let i = 0; i < 50; i++) {
    const attackType = attackTypes[Math.floor(Math.random() * attackTypes.length)];
    const severity = severities[Math.floor(Math.random() * severities.length)];
    const sourceIp = sourceIps[Math.floor(Math.random() * sourceIps.length)];
    const destinationIp = destinationIps[Math.floor(Math.random() * destinationIps.length)];
    const detectionModel = detectionModels[Math.floor(Math.random() * detectionModels.length)];

    events.push({
      id: `event_${i + 1}`,
      timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
      severity,
      attackType,
      sourceIp,
      destinationIp,
      status: Math.random() > 0.7 ? 'resolved' : Math.random() > 0.5 ? 'investigating' : 'new',
      responseStrategy: getResponseStrategy(attackType),
      description: `检测到${attackType}攻击，源IP: ${sourceIp}，目标IP: ${destinationIp}`,
      detectionModel,
      evidence: generateEvidence(attackType, detectionModel),
    });
  }

  return events;
};

// 为了向后兼容，保留原有函数名
export const generateMockData = generateSecurityEvents;

// 生成流量数据
export const generateTrafficData = (): TrafficData[] => {
  const protocols = ['HTTP', 'HTTPS', 'TCP', 'UDP', 'DNS', 'FTP'];
  const sourceIps = [
    '192.168.1.100', '10.0.0.50', '172.16.0.20', 
    '203.195.147.89', '185.220.101.23', '45.148.10.78'
  ];
  const destinationIps = [
    '192.168.1.10', '192.168.1.20', '10.0.0.100', 
    '172.16.0.10', '203.195.147.10'
  ];

  const trafficData: TrafficData[] = [];
  
  for (let i = 0; i < 100; i++) {
    trafficData.push({
      timestamp: new Date(Date.now() - Math.random() * 60 * 60 * 1000), // 最近1小时
      sourceIp: sourceIps[Math.floor(Math.random() * sourceIps.length)],
      destinationIp: destinationIps[Math.floor(Math.random() * destinationIps.length)],
      protocol: protocols[Math.floor(Math.random() * protocols.length)],
      port: Math.floor(Math.random() * 65535) + 1,
      bytesTransferred: Math.floor(Math.random() * 10000000),
      packetsCount: Math.floor(Math.random() * 10000),
      isMalicious: Math.random() > 0.7,
      confidence: Math.random()
    });
  }

  return trafficData;
};

// 生成系统性能指标
export const generateSystemMetrics = (): SystemMetrics => {
  return {
    throughput: Math.random() * 50 + 30, // 30-80 Mfps
    bandwidth: Math.random() * 80 + 20, // 20-100 Gbps
    cpuUsage: Math.random() * 60 + 20, // 20-80%
    engineLoad: Math.random() * 70 + 10, // 10-80%
    legalTrafficRate: Math.random() * 20 + 70, // 70-90%
    falsePositiveRate: Math.random() * 5 + 1, // 1-6%
    falseNegativeRate: Math.random() * 3 + 0.5 // 0.5-3.5%
  };
};

// 生成攻击统计数据
export const generateAttackStats = (): AttackStats => {
  const total = Math.floor(Math.random() * 200) + 100;
  const critical = Math.floor(Math.random() * 20) + 5;
  const high = Math.floor(Math.random() * 30) + 10;
  const medium = Math.floor(Math.random() * 50) + 20;
  const low = total - critical - high - medium;

  return {
    total,
    critical,
    high,
    medium,
    low: Math.max(low, 0)
  };
};

// 生成地理位置数据
export const generateGeoLocations = (): GeoLocation[] => {
  const locations = [
    { country: 'Russia', city: 'Moscow', lat: 55.7558, lng: 37.6176 },
    { country: 'China', city: 'Beijing', lat: 39.9042, lng: 116.4074 },
    { country: 'USA', city: 'New York', lat: 40.7128, lng: -74.0060 },
    { country: 'Germany', city: 'Berlin', lat: 52.5200, lng: 13.4050 },
    { country: 'Japan', city: 'Tokyo', lat: 35.6762, lng: 139.6503 },
    { country: 'Brazil', city: 'São Paulo', lat: -23.5505, lng: -46.6333 }
  ];

  return locations.map((loc, index) => ({
    ...loc,
    ip: `${45 + index}.${148 + index}.${10 + index}.${78 + index}`,
    attackCount: Math.floor(Math.random() * 50) + 10
  }));
};

// 生成模型状态数据
export const generateModels = (): ModelStatus[] => {
  return [
    {
      id: 'cnn-1',
      name: 'CNN卷积网络',
      type: 'CNN',
      status: 'online',
      accuracy: 96.5,
      lastUpdate: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000)
    },
    {
      id: 'lstm-1',
      name: 'LSTM时序模型',
      type: 'LSTM',
      status: 'online',
      accuracy: 94.2,
      lastUpdate: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000)
    },
    {
      id: 'transformer-1',
      name: 'CNN-Transformer混合架构',
      type: 'CNN-Transformer',
      status: 'warning',
      accuracy: 98.1,
      lastUpdate: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000)
    }
  ];
};

// 生成诱饵系统数据
export const generateHoneypots = (): HoneypotData[] => {
  return [
    {
      id: 'honeypot_1',
      name: '高交互SSH诱饵',
      type: 'high-interaction',
      status: 'active',
      interactions: Math.floor(Math.random() * 50) + 10,
      averageDwellTime: Math.random() * 20 + 5,
      lastInteraction: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
      location: '192.168.1.100'
    },
    {
      id: 'honeypot_2',
      name: '低交互HTTP诱饵',
      type: 'low-interaction',
      status: 'active',
      interactions: Math.floor(Math.random() * 30) + 5,
      averageDwellTime: Math.random() * 10 + 2,
      lastInteraction: new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000),
      location: '192.168.1.101'
    },
    {
      id: 'honeypot_3',
      name: '数据库诱饵',
      type: 'high-interaction',
      status: 'inactive',
      interactions: Math.floor(Math.random() * 20) + 2,
      averageDwellTime: Math.random() * 15 + 3,
      lastInteraction: new Date(Date.now() - Math.random() * 48 * 60 * 60 * 1000),
      location: '192.168.1.102'
    }
  ];
};

// 生成缓解策略数据
export const generateMitigationStrategies = (): MitigationStrategy[] => {
  return [
    {
      id: 'ms-001',
      name: 'DDoS流量限制',
      type: 'rate-limit',
      conditions: ['检测到DDoS攻击', '流量峰值 > 1000 Mbps'],
      actions: ['限制源IP流量', '触发告警'],
      isActive: true,
      successRate: 95.6
    },
    {
      id: 'ms-002',
      name: '恶意IP封禁',
      type: 'block-ip',
      conditions: ['确认恶意IP', '威胁等级 > 7'],
      actions: ['封禁IP地址', '记录封禁日志'],
      isActive: true,
      successRate: 89.2
    },
    {
      id: 'ms-003',
      name: '资产隔离',
      type: 'isolate-asset',
      conditions: ['主机被入侵', '横向移动检测'],
      actions: ['隔离受影响主机', '阻断网络连接'],
      isActive: false,
      successRate: 78.9
    }
  ];
};

const getResponseStrategy = (attackType: string): string => {
  const strategies: Record<string, string> = {
    'HTTP/2 DoS': '基于DDPG算法自动限速',
    '加密恶意流量': '深度包检测+流量隔离',
    'APT攻击': '多跳路径追踪+诱饵部署',
    'DDoS攻击': 'SDN流表下发+流量清洗',
    '端口扫描': 'IP黑名单+防火墙规则',
    'SQL注入': 'WAF拦截+数据库保护',
    '恶意软件通信': 'C&C通信阻断',
    '暴力破解': '账户锁定+访问限制',
  };
  return strategies[attackType] || '自动缓解策略';
};

const generateEvidence = (attackType: string, _model: string): string[] => {
  const evidenceMap: Record<string, string[]> = {
    'HTTP/2 DoS': [
      'TCP流量均值异常',
      '连接频率超出阈值',
      'HTTP/2帧结构异常',
    ],
    '加密恶意流量': [
      '流量熵值异常',
      '时序特征不匹配',
      '加密协议指纹识别',
    ],
    'APT攻击': [
      '多阶段攻击特征',
      '横向移动模式',
      '数据外泄迹象',
    ],
    'DDoS攻击': [
      '异常流量峰值',
      '源IP分布异常',
      '反射放大攻击特征',
    ],
  };

  return evidenceMap[attackType] || ['异常流量特征', '恶意行为模式'];
};

// 计算攻击统计
export const calculateAttackStats = (events: SecurityEvent[]): AttackStats => {
  const stats = {
    total: events.length,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  events.forEach((event) => {
    stats[event.severity]++;
  });

  return stats;
};

// 格式化日期
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
};

// 格式化数字
export const formatNumber = (num: number, decimals: number = 2): string => {
  return num.toFixed(decimals);
};

// 获取严重性颜色
export const getSeverityColor = (severity: string): string => {
  const colors: Record<string, string> = {
    critical: '#ff4d4f',
    high: '#ff7a45',
    medium: '#ffa940',
    low: '#52c41a',
  };
  return colors[severity] || '#d9d9d9';
};

// 获取状态颜色
export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    new: '#ff4d4f',
    investigating: '#faad14',
    resolved: '#52c41a',
    online: '#52c41a',
    warning: '#faad14',
    offline: '#ff4d4f',
  };
  return colors[status] || '#d9d9d9';
};