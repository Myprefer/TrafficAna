// 应用配置
export interface AppConfig {
  // 数据源配置
  dataSource: 'mock' | 'api';
  // API基础URL
  apiBaseUrl: string;
  // 是否开启调试模式
  debugMode: boolean;
  // 数据刷新间隔(毫秒)
  refreshInterval: number;
}

// 默认配置
const defaultConfig: AppConfig = {
  dataSource: 'mock', // 默认使用模拟数据
  apiBaseUrl: 'http://localhost:8080/api',
  debugMode: true,
  refreshInterval: 5000, // 5秒刷新一次
};

// 从环境变量或localStorage获取配置
const getConfig = (): AppConfig => {
  try {
    // 优先从localStorage读取用户配置
    const savedConfig = localStorage.getItem('app-config');
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig);
      return { ...defaultConfig, ...parsed };
    }
  } catch (error) {
    console.warn('Failed to load config from localStorage:', error);
  }

  // 从环境变量读取配置
  return {
    ...defaultConfig,
    dataSource: (import.meta.env.VITE_DATA_SOURCE as 'mock' | 'api') || defaultConfig.dataSource,
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || defaultConfig.apiBaseUrl,
    debugMode: import.meta.env.VITE_DEBUG_MODE === 'true' || defaultConfig.debugMode,
  };
};

// 保存配置到localStorage
export const saveConfig = (config: Partial<AppConfig>) => {
  try {
    const currentConfig = getConfig();
    const newConfig = { ...currentConfig, ...config };
    localStorage.setItem('app-config', JSON.stringify(newConfig));
    
    // 触发配置更新事件
    window.dispatchEvent(new CustomEvent('config-updated', { detail: newConfig }));
    
    return newConfig;
  } catch (error) {
    console.error('Failed to save config:', error);
    throw error;
  }
};

// 导出配置实例
export const config = getConfig();

// 配置更新监听器
export const onConfigChange = (callback: (config: AppConfig) => void) => {
  const handler = (event: CustomEvent) => {
    callback(event.detail);
  };
  window.addEventListener('config-updated', handler as EventListener);
  
  // 返回清理函数
  return () => {
    window.removeEventListener('config-updated', handler as EventListener);
  };
};