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

// API响应基础接口
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: string;
}

// HTTP请求工具
class HttpClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: ApiResponse<T> = await response.json();
      
      if (result.code !== 200) {
        throw new Error(`API Error ${result.code}: ${result.message}`);
      }

      return result.data;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// API服务类
class ApiService {
  private client: HttpClient;

  constructor() {
    this.client = new HttpClient(config.apiBaseUrl);
  }

  // 仪表板相关API
  async getSystemMetrics(): Promise<SystemMetrics> {
    return this.client.get<SystemMetrics>('/dashboard/metrics');
  }

  async getAttackStats(): Promise<AttackStats> {
    return this.client.get<AttackStats>('/dashboard/stats');
  }

  async getGeoLocations(): Promise<GeoLocation[]> {
    return this.client.get<GeoLocation[]>('/dashboard/geo');
  }

  // 安全事件相关API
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
    const query = params ? new URLSearchParams(params as any).toString() : '';
    return this.client.get<{
      total: number;
      page: number;
      pageSize: number;
      events: SecurityEvent[];
    }>(`/events${query ? `?${query}` : ''}`);
  }

  async updateEventStatus(eventId: string, data: { status: string; comment?: string }) {
    return this.client.put(`/events/${eventId}/status`, data);
  }

  async mitigateEvent(eventId: string, data: {
    strategyType: 'auto' | 'manual';
    strategyId?: string;
    parameters?: any;
  }) {
    return this.client.post(`/events/${eventId}/mitigate`, data);
  }

  // 流量分析相关API
  async getRealtimeTraffic(params?: {
    limit?: number;
    protocol?: string;
    maliciousOnly?: boolean;
  }): Promise<TrafficData[]> {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    return this.client.get<TrafficData[]>(`/traffic/realtime${query ? `?${query}` : ''}`);
  }

  async getTrafficStats(params?: {
    startTime?: string;
    endTime?: string;
    granularity?: string;
  }) {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    return this.client.get(`/traffic/stats${query ? `?${query}` : ''}`);
  }

  // 攻击溯源相关API
  async getAttackPath(eventId: string) {
    return this.client.get(`/traceback/${eventId}/path`);
  }

  async analyzeAttackPattern(data: {
    sourceIp: string;
    timeRange: { start: string; end: string };
    includeHoneypot?: boolean;
  }) {
    return this.client.post('/traceback/analyze', data);
  }

  // 诱饵系统相关API
  async getHoneypots(): Promise<HoneypotData[]> {
    return this.client.get<HoneypotData[]>('/honeypots');
  }

  // 模型和策略相关API
  async getModels(): Promise<ModelStatus[]> {
    return this.client.get<ModelStatus[]>('/models');
  }

  async updateModelStatus(modelId: string, data: { status: 'online' | 'offline' }) {
    return this.client.put(`/models/${modelId}/status`, data);
  }

  async getStrategies(): Promise<MitigationStrategy[]> {
    return this.client.get<MitigationStrategy[]>('/strategies');
  }

  async createStrategy(data: Omit<MitigationStrategy, 'id' | 'successRate'>) {
    return this.client.post('/strategies', data);
  }

  async updateStrategy(strategyId: string, data: Partial<MitigationStrategy>) {
    return this.client.put(`/strategies/${strategyId}`, data);
  }

  // 报告相关API
  async generateReport(data: {
    type: 'security' | 'performance' | 'comprehensive';
    period: { start: string; end: string };
    format?: 'json' | 'pdf';
  }): Promise<ReportData> {
    return this.client.post<ReportData>('/reports/generate', data);
  }

  async getReportHistory(params?: {
    page?: number;
    pageSize?: number;
    type?: string;
  }) {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    return this.client.get(`/reports/history${query ? `?${query}` : ''}`);
  }
}

// 导出API服务实例
export const apiService = new ApiService();