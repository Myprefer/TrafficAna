import type { TrafficData } from '../types';

export class TrafficMonitorService {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private callbacks: Set<(data: TrafficData[]) => void> = new Set();
  private baseUrl: string;
  private wsUrl: string;
  private isConnecting: boolean = false;

  constructor(baseUrl: string = 'http://localhost:3001') {
    this.baseUrl = baseUrl;
    this.wsUrl = baseUrl.replace('http', 'ws');
  }

  // 连接WebSocket
  connect() {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return;
    }

    this.isConnecting = true;

    try {
      this.ws = new WebSocket(this.wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected to traffic monitor');
        this.isConnecting = false;
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          if (message.type === 'traffic' || message.type === 'history') {
            const trafficData = message.data.map((item: any) => ({
              ...item,
              timestamp: new Date(item.timestamp),
            }));
            
            // 通知所有订阅者
            this.callbacks.forEach(callback => callback(trafficData));
          }
        } catch (error) {
          console.error('Error parsing traffic data:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.isConnecting = false;
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected, attempting to reconnect...');
        this.isConnecting = false;
        this.ws = null;
        
        // 5秒后自动重连
        this.reconnectTimer = setTimeout(() => {
          this.connect();
        }, 5000);
      };
    } catch (error) {
      console.error('Error creating WebSocket:', error);
      this.isConnecting = false;
    }
  }

  // 断开连接
  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  // 订阅流量数据更新
  subscribe(callback: (data: TrafficData[]) => void) {
    this.callbacks.add(callback);
    
    // 返回取消订阅函数
    return () => {
      this.callbacks.delete(callback);
    };
  }

  // 获取历史数据
  async getHistory(limit: number = 100): Promise<TrafficData[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/traffic/history?limit=${limit}`);
      if (!response.ok) {
        throw new Error('Failed to fetch history');
      }
      
      const data = await response.json();
      return data.map((item: any) => ({
        ...item,
        timestamp: new Date(item.timestamp),
      }));
    } catch (error) {
      console.error('Error fetching history:', error);
      return [];
    }
  }

  // 获取统计数据
  async getStats() {
    try {
      const response = await fetch(`${this.baseUrl}/api/traffic/stats`);
      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching stats:', error);
      return null;
    }
  }

  // 获取网络接口
  async getInterfaces() {
    try {
      const response = await fetch(`${this.baseUrl}/api/interfaces`);
      if (!response.ok) {
        throw new Error('Failed to fetch interfaces');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching interfaces:', error);
      return [];
    }
  }

  // 开始捕获
  async startCapture() {
    try {
      const response = await fetch(`${this.baseUrl}/api/capture/start`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Failed to start capture');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error starting capture:', error);
      return { status: 'error', message: String(error) };
    }
  }

  // 停止捕获
  async stopCapture() {
    try {
      const response = await fetch(`${this.baseUrl}/api/capture/stop`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('Failed to stop capture');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error stopping capture:', error);
      return { status: 'error', message: String(error) };
    }
  }
}

// 创建单例实例
export const trafficMonitor = new TrafficMonitorService();
