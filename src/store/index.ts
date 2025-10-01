import { create } from 'zustand';
import { dataService } from '../services/data';
import type {
    AttackPathEdge,
    AttackPathNode,
    AttackStats,
    GeoLocation,
    HoneypotData,
    MitigationStrategy,
    ModelStatus,
    SecurityEvent,
    SystemMetrics,
    TrafficData,
} from '../types';

interface SystemStore {
  // 系统指标
  metrics: SystemMetrics;
  setMetrics: (metrics: SystemMetrics) => void;

  // 安全事件
  events: SecurityEvent[];
  setEvents: (events: SecurityEvent[]) => void;
  addEvent: (event: SecurityEvent) => void;
  updateEvent: (id: string, updates: Partial<SecurityEvent>) => void;

  // 攻击统计
  attackStats: AttackStats;
  setAttackStats: (stats: AttackStats) => void;

  // 地理位置数据
  geoData: GeoLocation[];
  setGeoData: (data: GeoLocation[]) => void;

  // 模型状态
  models: ModelStatus[];
  setModels: (models: ModelStatus[]) => void;

  // 实时流量
  trafficData: TrafficData[];
  setTrafficData: (data: TrafficData[]) => void;
  addTrafficData: (data: TrafficData) => void;

  // 攻击路径
  attackPath: {
    nodes: AttackPathNode[];
    edges: AttackPathEdge[];
  };
  setAttackPath: (nodes: AttackPathNode[], edges: AttackPathEdge[]) => void;

  // 诱饵系统
  honeypots: HoneypotData[];
  setHoneypots: (honeypots: HoneypotData[]) => void;

  // 缓解策略
  strategies: MitigationStrategy[];
  setStrategies: (strategies: MitigationStrategy[]) => void;

  // 选中的事件
  selectedEvent: SecurityEvent | null;
  setSelectedEvent: (event: SecurityEvent | null) => void;

  // 异步数据加载方法
  loadSystemMetrics: () => Promise<void>;
  loadAttackStats: () => Promise<void>;
  loadGeoData: () => Promise<void>;
  loadSecurityEvents: (params?: any) => Promise<void>;
  loadModels: () => Promise<void>;
  loadTrafficData: () => Promise<void>;
  loadHoneypots: () => Promise<void>;
  loadStrategies: () => Promise<void>;
}

export const useSystemStore = create<SystemStore>((set) => ({
  metrics: {
    throughput: 7.44,
    bandwidth: 10,
    cpuUsage: 2318,
    engineLoad: 85,
    legalTrafficRate: 92,
    falsePositiveRate: 0.81,
    falseNegativeRate: 0.9,
  },
  setMetrics: (metrics) => set({ metrics }),

  events: [],
  setEvents: (events) => set({ events }),
  addEvent: (event) => set((state) => ({ events: [event, ...state.events] })),
  updateEvent: (id, updates) =>
    set((state) => ({
      events: state.events.map((event) =>
        event.id === id ? { ...event, ...updates } : event
      ),
    })),

  attackStats: {
    total: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  },
  setAttackStats: (attackStats) => set({ attackStats }),

  geoData: [],
  setGeoData: (geoData) => set({ geoData }),

  models: [],
  setModels: (models) => set({ models }),

  trafficData: [],
  setTrafficData: (trafficData) => set({ trafficData }),
  addTrafficData: (data) =>
    set((state) => ({
      trafficData: [data, ...state.trafficData.slice(0, 999)], // 保持最新1000条
    })),

  attackPath: {
    nodes: [],
    edges: [],
  },
  setAttackPath: (nodes, edges) => set({ attackPath: { nodes, edges } }),

  honeypots: [],
  setHoneypots: (honeypots) => set({ honeypots }),

  strategies: [],
  setStrategies: (strategies) => set({ strategies }),

  selectedEvent: null,
  setSelectedEvent: (selectedEvent) => set({ selectedEvent }),

  // 异步数据加载方法
  loadSystemMetrics: async () => {
    try {
      const metrics = await dataService.getSystemMetrics();
      set({ metrics });
    } catch (error) {
      console.error('Failed to load system metrics:', error);
    }
  },

  loadAttackStats: async () => {
    try {
      const attackStats = await dataService.getAttackStats();
      set({ attackStats });
    } catch (error) {
      console.error('Failed to load attack stats:', error);
    }
  },

  loadGeoData: async () => {
    try {
      const geoData = await dataService.getGeoLocations();
      set({ geoData });
    } catch (error) {
      console.error('Failed to load geo data:', error);
    }
  },

  loadSecurityEvents: async (params = {}) => {
    try {
      const result = await dataService.getSecurityEvents(params);
      set({ events: result.events });
    } catch (error) {
      console.error('Failed to load security events:', error);
    }
  },

  loadModels: async () => {
    try {
      const models = await dataService.getModels();
      set({ models });
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  },

  loadTrafficData: async () => {
    try {
      const trafficData = await dataService.getRealtimeTraffic();
      set({ trafficData });
    } catch (error) {
      console.error('Failed to load traffic data:', error);
    }
  },

  loadHoneypots: async () => {
    try {
      const honeypots = await dataService.getHoneypots();
      set({ honeypots });
    } catch (error) {
      console.error('Failed to load honeypots:', error);
    }
  },

  loadStrategies: async () => {
    try {
      const strategies = await dataService.getStrategies();
      set({ strategies });
    } catch (error) {
      console.error('Failed to load strategies:', error);
    }
  },
}));