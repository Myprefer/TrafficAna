import type { AttackStats, SecurityEvent } from '../types';

// 生成模拟数据
export const generateMockData = () => {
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