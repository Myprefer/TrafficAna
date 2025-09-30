// 安全事件类型
export interface SecurityEvent {
  id: string;
  timestamp: Date;
  severity: 'critical' | 'high' | 'medium' | 'low';
  attackType: string;
  sourceIp: string;
  destinationIp: string;
  status: 'new' | 'investigating' | 'resolved';
  responseStrategy: string;
  description: string;
  detectionModel: string;
  evidence: string[];
}

// 攻击统计
export interface AttackStats {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

// 地理位置信息
export interface GeoLocation {
  country: string;
  city: string;
  lat: number;
  lng: number;
  ip: string;
  attackCount: number;
}

// 模型状态
export interface ModelStatus {
  id: string;
  name: string;
  type: 'CNN' | 'LSTM' | 'GRU' | 'CNN-Transformer';
  status: 'online' | 'warning' | 'offline';
  accuracy: number;
  lastUpdate: Date;
}

// 系统性能指标
export interface SystemMetrics {
  throughput: number; // Mfps
  bandwidth: number; // Gbps
  cpuUsage: number; // %
  engineLoad: number; // %
  legalTrafficRate: number; // %
  falsePositiveRate: number; // %
  falseNegativeRate: number; // %
}

// 流量数据
export interface TrafficData {
  timestamp: Date;
  sourceIp: string;
  destinationIp: string;
  protocol: string;
  port: number;
  bytesTransferred: number;
  packetsCount: number;
  isMalicious: boolean;
  confidence: number;
}

// 攻击路径节点
export interface AttackPathNode {
  id: string;
  ip: string;
  type: 'attacker' | 'victim' | 'reflector' | 'honeypot';
  label: string;
  country?: string;
}

// 攻击路径边
export interface AttackPathEdge {
  source: string;
  target: string;
  type: 'direct' | 'reflected' | 'compromised';
  weight: number;
  protocol: string;
}

// 诱饵系统
export interface HoneypotData {
  id: string;
  name: string;
  type: 'high-interaction' | 'low-interaction';
  status: 'active' | 'inactive';
  interactions: number;
  averageDwellTime: number; // minutes
  lastInteraction: Date;
  location: string;
}

// 缓解策略
export interface MitigationStrategy {
  id: string;
  name: string;
  type: 'rate-limit' | 'block-ip' | 'isolate-asset' | 'sdn-flow';
  conditions: string[];
  actions: string[];
  isActive: boolean;
  successRate: number;
}

// 报告数据
export interface ReportData {
  period: {
    start: Date;
    end: Date;
  };
  totalEvents: number;
  resolvedEvents: number;
  topAttackTypes: Array<{
    type: string;
    count: number;
  }>;
  systemEffectiveness: {
    detectionRate: number;
    responseTime: number;
    mitigationSuccess: number;
  };
}