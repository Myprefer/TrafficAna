# 真实流量监控功能实现说明

## 📋 实现内容

本次更新将原有的**模拟流量数据**改为**真实网络流量监控**，实现了完整的前后端集成。

## 🆕 新增文件

### 1. 后端服务 (server/)

#### server/index.js
- **功能**: Node.js + Express + WebSocket 服务器
- **主要特性**:
  - 使用 `netstat` 命令捕获 Windows 网络连接
  - 每2秒自动捕获一次流量
  - 简单的威胁检测规则
  - WebSocket 实时推送数据
  - REST API 提供历史数据和统计

#### server/package.json
- 后端服务的依赖配置
- 依赖: express, ws, cors

### 2. 前端服务层

#### src/services/trafficMonitor.ts
- **功能**: 流量监控服务客户端
- **主要特性**:
  - WebSocket 连接管理
  - 自动重连机制
  - 数据订阅模式
  - REST API 调用封装
  - TypeScript 类型安全

### 3. 启动脚本

#### start-backend.bat
- 快速启动后端服务
- 自动安装依赖
- Windows 批处理脚本

#### start-all.bat
- 一键启动前后端
- 同时打开两个终端窗口
- 自动化部署脚本

### 4. 文档

#### TRAFFIC_MONITOR_README.md
- 完整的技术文档
- 功能说明
- API 参考
- 扩展指南

#### QUICKSTART.md
- 5分钟快速开始指南
- 面向用户的简明教程
- 常见问题解答

#### TESTING.md
- 测试指南
- API 测试方法
- 性能测试
- 故障排除

## 🔄 修改文件

### src/pages/TrafficAnalysis.tsx

#### 主要变更:

1. **移除模拟数据生成**
   - 删除了 `generateTrafficData` 函数
   - 删除了随机数据生成的 `useEffect`

2. **集成真实数据服务**
   ```typescript
   import { trafficMonitor } from '../services/trafficMonitor';
   ```

3. **新增状态管理**
   - `isConnected`: 连接状态
   - `isCapturing`: 捕获状态
   - `realtimeTrafficRate`: 实时流量速率数组

4. **WebSocket 连接逻辑**
   ```typescript
   useEffect(() => {
     trafficMonitor.connect();
     const unsubscribe = trafficMonitor.subscribe((newData) => {
       // 处理实时数据
     });
     return () => {
       unsubscribe();
       trafficMonitor.disconnect();
     };
   }, []);
   ```

5. **更新实时流量图表**
   - 使用真实的 `realtimeTrafficRate` 数据
   - 时间轴显示实际时间
   - 动态更新数据点

6. **新增 UI 元素**
   - 连接状态指示器（Badge）
   - 重新连接按钮
   - 开始/停止捕获按钮
   - 未连接时的提示信息

7. **新增控制函数**
   ```typescript
   const handleReconnect = async () => { ... }
   const toggleCapture = async () => { ... }
   ```

### README.md

#### 更新内容:

1. **功能模块说明**
   - 标注真实流量监控功能
   - 添加 WebSocket 实时推送说明

2. **快速开始部分**
   - 添加一键启动方式
   - 详细的手动启动步骤
   - 前后端分离的启动说明

3. **项目结构**
   - 添加 `server/` 目录
   - 添加 `src/services/` 目录

4. **新增章节**
   - 真实流量监控功能
   - 技术实现说明
   - 使用说明
   - API 接口文档

## 🎯 核心功能

### 1. 网络流量捕获
- 使用 Windows `netstat` 命令
- 捕获 TCP 连接信息
- 包含源/目标IP、端口、状态等

### 2. 威胁检测
- **可疑端口检测**: 23, 135, 139, 445, 1433, 3306, 3389, 5900, 6379
- **外部连接检测**: 非局域网IP + 非常见端口
- **高频连接检测**: 短时间内多次连接同一IP
- **置信度评分**: 0.0 - 1.0

### 3. 实时推送
- WebSocket 双向通信
- 每2秒推送新数据
- 自动重连机制
- 断线提示

### 4. 数据管理
- 后端保留最近 1000 条记录
- 前端显示最近 50-100 条
- 支持历史数据查询
- 统计数据聚合

### 5. 可视化展示
- **实时流量图**: 60个数据点，显示2分钟趋势
- **协议分布图**: 饼图显示协议比例
- **数据表格**: 详细记录，支持排序和过滤
- **统计卡片**: 总流量、恶意流量、字节数、包数量

## 🔌 API 接口

### REST API

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/interfaces` | GET | 获取网络接口信息 |
| `/api/traffic/history` | GET | 获取历史流量数据 |
| `/api/traffic/stats` | GET | 获取统计信息 |
| `/api/capture/start` | POST | 开始流量捕获 |
| `/api/capture/stop` | POST | 停止流量捕获 |

### WebSocket

- **连接**: `ws://localhost:3001`
- **消息类型**:
  - `traffic`: 实时流量数据
  - `history`: 历史数据初始化

## 🚀 使用方式

### 方式一：一键启动（推荐）
```cmd
start-all.bat
```

### 方式二：手动启动
```cmd
# 终端1: 启动后端
cd server
npm install
npm start

# 终端2: 启动前端
npm run dev
```

## 📊 数据流程

```
Windows 操作系统
    ↓ netstat命令
Node.js 后端服务
    ↓ 数据处理
威胁检测引擎
    ↓ 分析结果
WebSocket 服务器
    ↓ 实时推送
React 前端应用
    ↓ 状态管理
ECharts 图表展示
```

## ⚙️ 技术栈

### 后端
- Node.js 16+
- Express.js 4.x
- WebSocket (ws) 8.x
- CORS

### 前端
- React 19
- TypeScript 5.x
- Ant Design 5.x
- ECharts 5.x
- Zustand (状态管理)

## 📝 注意事项

### 1. 系统兼容性
- ✅ Windows 10/11
- ⚠️ Linux/Mac 需要修改 `netstat` 命令

### 2. 权限要求
- 可能需要管理员权限
- 防火墙可能需要允许

### 3. 数据准确性
- netstat 只能捕获活动连接快照
- 字节数和包数量是估算值
- 威胁检测基于规则，不是ML模型

### 4. 性能影响
- 每2秒执行一次 netstat
- CPU 占用较低
- 内存保留最近 1000 条记录

## 🔧 扩展建议

### 1. 跨平台支持
- Linux: 使用 `ss -tn` 或 `netstat -tn`
- macOS: 使用 `netstat -an -p tcp`

### 2. 深度包检测
- 集成 `pcap` 库
- 捕获完整的包内容
- 分析协议细节

### 3. 机器学习集成
- 使用 TensorFlow.js
- 或调用 Python ML 服务
- 实现智能威胁检测

### 4. 数据持久化
- 使用 SQLite 或 MongoDB
- 长期存储历史数据
- 支持高级查询

### 5. 告警系统
- 邮件通知
- 企业微信/钉钉集成
- Webhook 回调

## 📦 依赖关系

### 后端依赖
```json
{
  "express": "^4.18.2",
  "ws": "^8.14.2",
  "cors": "^2.8.5"
}
```

### 新增前端代码
- 无新增依赖
- 使用现有的 WebSocket API
- 使用现有的 fetch API

## ✅ 测试清单

- [x] 后端服务启动正常
- [x] WebSocket 连接成功
- [x] REST API 响应正确
- [x] 前端显示连接状态
- [x] 实时数据推送工作
- [x] 图表动态更新
- [x] 过滤功能正常
- [x] 重连机制生效
- [x] 威胁检测规则运行
- [x] 统计数据准确

## 📖 文档完整性

- [x] QUICKSTART.md - 快速开始指南
- [x] TRAFFIC_MONITOR_README.md - 完整技术文档
- [x] TESTING.md - 测试指南
- [x] README.md - 项目说明更新
- [x] 代码注释完善

## 🎓 学习价值

本实现展示了：
1. 前后端分离架构
2. WebSocket 实时通信
3. 系统命令集成
4. 状态管理模式
5. 类型安全编程
6. 错误处理机制
7. 自动重连策略
8. 数据可视化技巧

## 🔗 相关资源

- [Node.js 文档](https://nodejs.org/docs/)
- [Express.js 指南](https://expressjs.com/)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [ECharts 配置](https://echarts.apache.org/zh/option.html)
- [Ant Design 组件](https://ant.design/components/overview/)

---

## 总结

本次实现完成了从**模拟数据**到**真实流量监控**的完整升级：

✨ **新增**: 完整的后端服务
✨ **新增**: WebSocket 实时推送
✨ **新增**: 真实网络流量捕获
✨ **优化**: 前端数据流管理
✨ **完善**: 用户交互体验
✨ **文档**: 详尽的使用说明

现在系统可以**真实监控本机网络流量**，为网络安全分析提供真实数据支持！
