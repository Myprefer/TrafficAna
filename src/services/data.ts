import { config } from '../config';
import type {
    AttackStats,
    GeoLocation,
    HoneypotData,
    MitigationStrategy,
    ModelStatus,
    ReportData,
    SecurityEvent,
    SystemMetrics,
    TrafficData
} from '../types';
import {
    generateAttackStats,
    generateGeoLocations,
    generateHoneypots,
    generateMitigationStrategies,
    generateModels,
    generateSecurityEvents,
    generateSystemMetrics,
    generateTrafficData
} from '../utils';
import { apiService } from './api';

// 数据服务类
class DataService {
  private isUsingApi(): boolean {
    return config.dataSource === 'api';
  }

  // 仪表板数据
  async getSystemMetrics(): Promise<SystemMetrics> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getSystemMetrics();
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        return generateSystemMetrics();
      }
    }
    return generateSystemMetrics();
  }

  async getAttackStats(): Promise<AttackStats> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getAttackStats();
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        return generateAttackStats();
      }
    }
    return generateAttackStats();
  }

  async getGeoLocations(): Promise<GeoLocation[]> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getGeoLocations();
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        return generateGeoLocations();
      }
    }
    return generateGeoLocations();
  }

  // 安全事件数据
  async getSecurityEvents(params?: {
    page?: number;
    pageSize?: number;
    severity?: string;
    status?: string;
    attackType?: string;
    sourceIp?: string;
    startTime?: string;
    endTime?: string;
  }): Promise<{
    total: number;
    page: number;
    pageSize: number;
    events: SecurityEvent[];
  }> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getSecurityEvents(params);
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        // 生成模拟分页数据
        const mockEvents = generateSecurityEvents();
        const page = params?.page || 1;
        const pageSize = params?.pageSize || 20;
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        
        return {
          total: mockEvents.length,
          page,
          pageSize,
          events: mockEvents.slice(start, end)
        };
      }
    }
    
    // 模拟数据分页
    const mockEvents = generateSecurityEvents();
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    
    return {
      total: mockEvents.length,
      page,
      pageSize,
      events: mockEvents.slice(start, end)
    };
  }

  async updateEventStatus(eventId: string, data: { status: string; comment?: string }) {
    if (this.isUsingApi()) {
      try {
        return await apiService.updateEventStatus(eventId, data);
      } catch (error) {
        console.warn('API failed, using mock response:', error);
        return { success: true };
      }
    }
    // 模拟更新成功
    return { success: true };
  }

  async mitigateEvent(eventId: string, data: {
    strategyType: 'auto' | 'manual';
    strategyId?: string;
    parameters?: any;
  }) {
    if (this.isUsingApi()) {
      try {
        return await apiService.mitigateEvent(eventId, data);
      } catch (error) {
        console.warn('API failed, using mock response:', error);
        return { success: true, message: '缓解策略执行成功' };
      }
    }
    // 模拟执行成功
    return { success: true, message: '缓解策略执行成功' };
  }

  // 流量数据
  async getRealtimeTraffic(params?: {
    limit?: number;
    protocol?: string;
    maliciousOnly?: boolean;
  }): Promise<TrafficData[]> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getRealtimeTraffic(params);
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        return generateTrafficData();
      }
    }
    return generateTrafficData();
  }

  async getTrafficStats(params?: {
    startTime?: string;
    endTime?: string;
    granularity?: string;
  }) {
    if (this.isUsingApi()) {
      try {
        return await apiService.getTrafficStats(params);
      } catch (error) {
        console.warn('API failed, using mock stats:', error);
        // 返回模拟统计数据
        return {
          totalBytes: Math.floor(Math.random() * 1000000000),
          totalPackets: Math.floor(Math.random() * 10000000),
          protocolDistribution: {
            HTTP: 45.2,
            HTTPS: 32.8,
            TCP: 12.5,
            UDP: 6.3,
            DNS: 2.1,
            FTP: 1.1
          }
        };
      }
    }
    // 返回模拟统计数据
    return {
      totalBytes: Math.floor(Math.random() * 1000000000),
      totalPackets: Math.floor(Math.random() * 10000000),
      protocolDistribution: {
        HTTP: 45.2,
        HTTPS: 32.8,
        TCP: 12.5,
        UDP: 6.3,
        DNS: 2.1,
        FTP: 1.1
      }
    };
  }

  // 攻击溯源数据
  async getAttackPath(eventId: string) {
    if (this.isUsingApi()) {
      try {
        return await apiService.getAttackPath(eventId);
      } catch (error) {
        console.warn('API failed, using mock attack path:', error);
        // 返回模拟攻击路径
        return {
          nodes: [
            { id: '1', ip: '45.148.10.78', type: 'attacker', label: '攻击源', country: 'Russia' },
            { id: '2', ip: '192.168.1.100', type: 'victim', label: '目标服务器', country: 'China' }
          ],
          edges: [
            { source: '1', target: '2', type: 'attack', protocol: 'HTTP', packets: 1500 }
          ]
        };
      }
    }
    // 返回模拟攻击路径
    return {
      nodes: [
        { id: '1', ip: '45.148.10.78', type: 'attacker', label: '攻击源', country: 'Russia' },
        { id: '2', ip: '192.168.1.100', type: 'victim', label: '目标服务器', country: 'China' }
      ],
      edges: [
        { source: '1', target: '2', type: 'attack', protocol: 'HTTP', packets: 1500 }
      ]
    };
  }

  // 诱饵系统数据
  async getHoneypots(): Promise<HoneypotData[]> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getHoneypots();
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        return generateHoneypots();
      }
    }
    return generateHoneypots();
  }

  // 模型数据
  async getModels(): Promise<ModelStatus[]> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getModels();
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        return generateModels();
      }
    }
    return generateModels();
  }

  async updateModelStatus(modelId: string, data: { status: 'online' | 'offline' }) {
    if (this.isUsingApi()) {
      try {
        return await apiService.updateModelStatus(modelId, data);
      } catch (error) {
        console.warn('API failed, using mock response:', error);
        return { success: true };
      }
    }
    return { success: true };
  }

  // 策略数据
  async getStrategies(): Promise<MitigationStrategy[]> {
    if (this.isUsingApi()) {
      try {
        return await apiService.getStrategies();
      } catch (error) {
        console.warn('API failed, falling back to mock data:', error);
        return generateMitigationStrategies();
      }
    }
    return generateMitigationStrategies();
  }

  async createStrategy(data: Omit<MitigationStrategy, 'id' | 'successRate'>) {
    if (this.isUsingApi()) {
      try {
        return await apiService.createStrategy(data);
      } catch (error) {
        console.warn('API failed, using mock response:', error);
        return { success: true, id: `strategy_${Date.now()}` };
      }
    }
    return { success: true, id: `strategy_${Date.now()}` };
  }

  async updateStrategy(strategyId: string, data: Partial<MitigationStrategy>) {
    if (this.isUsingApi()) {
      try {
        return await apiService.updateStrategy(strategyId, data);
      } catch (error) {
        console.warn('API failed, using mock response:', error);
        return { success: true };
      }
    }
    return { success: true };
  }

  // 报告数据
  async generateReport(data: {
    type: 'security' | 'performance' | 'comprehensive';
    period: { start: string; end: string };
    format?: 'json' | 'pdf';
  }): Promise<ReportData> {
    if (this.isUsingApi()) {
      try {
        return await apiService.generateReport(data);
      } catch (error) {
        console.warn('API failed, using mock report:', error);
        // 返回模拟报告数据
        return {
          period: {
            start: new Date(data.period.start),
            end: new Date(data.period.end)
          },
          totalEvents: Math.floor(Math.random() * 1000),
          resolvedEvents: Math.floor(Math.random() * 800),
          topAttackTypes: [
            { type: 'DDoS', count: 45 },
            { type: 'SQL注入', count: 32 },
            { type: '暴力破解', count: 28 }
          ],
          systemEffectiveness: {
            detectionRate: 96.5,
            responseTime: 2.3,
            mitigationSuccess: 94.2
          }
        };
      }
    }
    // 返回模拟报告数据
    return {
      period: {
        start: new Date(data.period.start),
        end: new Date(data.period.end)
      },
      totalEvents: Math.floor(Math.random() * 1000),
      resolvedEvents: Math.floor(Math.random() * 800),
      topAttackTypes: [
        { type: 'DDoS', count: 45 },
        { type: 'SQL注入', count: 32 },
        { type: '暴力破解', count: 28 }
      ],
      systemEffectiveness: {
        detectionRate: 96.5,
        responseTime: 2.3,
        mitigationSuccess: 94.2
      }
    };
  }
}

// 导出数据服务实例
export const dataService = new DataService();