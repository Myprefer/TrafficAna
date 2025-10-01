# 数据源配置使用说明

## 概述

项目现在支持两种数据源：
1. **模拟数据 (mock)**: 使用本地生成的模拟数据，适合开发和演示
2. **API数据 (api)**: 从后端API获取真实数据，适合生产环境

## 配置方式

### 1. 环境变量配置
在 `.env` 文件中设置：
```bash
# 数据源类型
VITE_DATA_SOURCE=mock  # 或 api

# API基础URL（仅在使用api时需要）
VITE_API_BASE_URL=http://localhost:8080/api

# 调试模式
VITE_DEBUG_MODE=true

# 数据刷新间隔
VITE_REFRESH_INTERVAL=5000
```

### 2. 界面配置
用户可以在系统界面右上角点击"配置"按钮进行设置：
- 切换数据源类型
- 修改API地址
- 调整刷新间隔
- 测试API连接

### 3. 程序配置
```typescript
import { config, saveConfig } from '../config';

// 获取当前配置
console.log(config.dataSource); // 'mock' 或 'api'

// 修改配置
saveConfig({
  dataSource: 'api',
  apiBaseUrl: 'https://your-api.com/api'
});
```

## 在组件中使用

### 使用Store异步方法（推荐）
```typescript
import { useSystemStore } from '../store';

const MyComponent = () => {
  const { 
    events, 
    loading,
    loadSecurityEvents 
  } = useSystemStore();

  useEffect(() => {
    // 加载数据 - 自动根据配置选择数据源
    loadSecurityEvents({ page: 1, pageSize: 20 });
  }, [loadSecurityEvents]);

  return (
    <div>
      {events.map(event => (
        <div key={event.id}>{event.description}</div>
      ))}
    </div>
  );
};
```

### 直接使用Data Service
```typescript
import { dataService } from '../services/data';

const MyComponent = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // 自动根据配置选择数据源
        const events = await dataService.getSecurityEvents();
        setData(events.events);
      } catch (error) {
        console.error('加载数据失败:', error);
      }
    };

    loadData();
  }, []);

  return <div>...</div>;
};
```

## API接口说明

### 后端接口要求
如果使用API数据源，后端需要实现以下接口：

1. **健康检查**: `GET /api/health`
2. **系统指标**: `GET /api/dashboard/metrics`
3. **攻击统计**: `GET /api/dashboard/stats`
4. **地理位置**: `GET /api/dashboard/geo`
5. **安全事件**: `GET /api/events`
6. **实时流量**: `GET /api/traffic/realtime`
7. **模型状态**: `GET /api/models`
8. **诱饵系统**: `GET /api/honeypots`
9. **缓解策略**: `GET /api/strategies`

详细API文档请参考 `API_DOCUMENTATION.md`

### 容错机制
- API调用失败时自动回退到模拟数据
- 控制台会输出警告信息
- 用户界面正常显示，不会出现错误

## 开发调试

### 启用调试模式
```bash
VITE_DEBUG_MODE=true
```

调试模式下：
- 控制台输出详细日志
- API调用失败信息
- 数据源切换通知

### 测试API连接
在配置界面点击"测试"按钮，或使用代码：
```typescript
const testConnection = async () => {
  try {
    const response = await fetch(`${config.apiBaseUrl}/health`);
    if (response.ok) {
      console.log('API连接成功');
    }
  } catch (error) {
    console.error('API连接失败:', error);
  }
};
```

## 部署说明

### 开发环境
```bash
# 使用模拟数据
npm run dev
```

### 生产环境
```bash
# 使用API数据
npm run build
npm run preview
```

确保 `.env.production` 配置正确：
```bash
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=https://your-production-api.com/api
VITE_DEBUG_MODE=false
```

## 常见问题

### Q: 如何在运行时切换数据源？
A: 使用界面配置功能，或调用 `saveConfig()` 方法。切换后建议刷新页面。

### Q: API调用失败怎么办？
A: 系统会自动回退到模拟数据，检查网络连接和API地址配置。

### Q: 如何添加新的数据接口？
A: 
1. 在 `services/api.ts` 中添加API方法
2. 在 `services/data.ts` 中添加数据服务方法
3. 在 `store/index.ts` 中添加对应的store方法

### Q: 模拟数据如何自定义？
A: 修改 `utils/index.ts` 中的生成函数，或直接在组件中使用自定义数据。