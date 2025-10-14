# 真实流量监控服务

## 功能说明

本服务实现了真实的网络流量监控功能，可以捕获本机的网络连接并进行分析。

## 技术实现

### 后端服务 (server/)
- 使用 Node.js + Express + WebSocket
- 通过 `netstat` 命令捕获网络连接（Windows）
- 实时分析流量并检测潜在威胁
- WebSocket 实时推送数据到前端

### 前端集成
- 使用 WebSocket 连接到后端服务
- 实时显示网络流量数据
- 支持过滤、搜索和详细分析

## 安装和运行

### 1. 安装后端依赖

```cmd
cd server
npm install
```

### 2. 启动后端服务

```cmd
npm start
```

服务将在 `http://localhost:3001` 启动

### 3. 启动前端应用

在另一个终端窗口：

```cmd
cd ..
npm run dev
```

前端将自动连接到后端服务

## 使用说明

### 连接状态

- 🟢 **已连接**: 绿色指示器表示已成功连接到流量监控服务
- 🔴 **未连接**: 红色指示器表示连接失败，请检查后端服务

### 功能按钮

- **重新连接**: 重新建立与后端服务的连接
- **开始/停止捕获**: 控制流量捕获的开始和停止

### 数据展示

1. **实时流量监控图**: 显示每2秒的流量速率（KB/s）
2. **协议分布图**: 显示各种协议的使用分布
3. **流量数据列表**: 详细的流量记录，包括：
   - 时间戳
   - 源IP和目标IP
   - 协议和端口
   - 字节数和包数量
   - 威胁状态和置信度

### 过滤功能

支持按以下条件过滤流量：
- 协议类型（TCP/UDP/HTTP等）
- 源IP地址
- 目标IP地址
- 流量类型（恶意/正常）

## 威胁检测规则

系统使用以下规则检测潜在威胁：

1. **可疑端口检测**: 连接到已知危险端口（如 23, 135, 445 等）
2. **外部连接检测**: 连接到非标准端口的外部IP
3. **连接频率检测**: 短时间内大量连接到同一IP

## API 端点

### REST API

- `GET /api/interfaces` - 获取网络接口列表
- `GET /api/traffic/history?limit=100` - 获取历史流量数据
- `GET /api/traffic/stats` - 获取流量统计信息
- `POST /api/capture/start` - 开始流量捕获
- `POST /api/capture/stop` - 停止流量捕获

### WebSocket

连接到 `ws://localhost:3001` 以接收实时流量数据

消息格式：
```json
{
  "type": "traffic" | "history",
  "data": [
    {
      "timestamp": "2025-10-13T10:30:00.000Z",
      "sourceIp": "192.168.1.100",
      "destinationIp": "203.195.147.89",
      "protocol": "TCP",
      "port": 443,
      "bytesTransferred": 4567,
      "packetsCount": 42,
      "isMalicious": false,
      "confidence": 0.15
    }
  ]
}
```

## 注意事项

### Windows 系统
- 需要管理员权限运行 `netstat` 命令
- 某些防火墙可能阻止网络监控

### 数据准确性
- `netstat` 只能捕获当前活动的连接
- 字节数和包数量是估算值（基于连接状态）
- 威胁检测是基于简单规则，不是机器学习模型

### 性能考虑
- 默认每2秒捕获一次
- 保留最近1000条记录
- 前端只显示最近100条记录

## 扩展功能

### Linux/Mac 支持

可以修改 `server/index.js` 中的 `captureNetworkConnections` 函数以支持其他操作系统：

```javascript
// Linux: 使用 ss 或 netstat
const { stdout } = await execAsync('ss -tn');

// Mac: 使用 netstat
const { stdout } = await execAsync('netstat -an -p tcp');
```

### 使用 Pcap 库

要获取更详细的流量信息，可以使用 `pcap` 或 `cap` Node.js 库：

```bash
npm install cap
```

### 添加机器学习模型

可以集成 TensorFlow.js 或调用 Python ML 服务来进行更智能的威胁检测。

## 故障排除

### 无法连接到后端服务

1. 确保后端服务正在运行：
   ```cmd
   cd server
   npm start
   ```

2. 检查端口 3001 是否被占用：
   ```cmd
   netstat -ano | findstr :3001
   ```

3. 检查防火墙设置

### 没有流量数据

1. 确保系统有网络活动
2. 在浏览器中打开一些网站以产生流量
3. 检查后端控制台的错误信息

### WebSocket 连接失败

1. 检查浏览器控制台的错误信息
2. 确保 WebSocket 端口未被阻止
3. 尝试重新连接按钮

## 开发调试

启用详细日志：

```javascript
// server/index.js
console.log('Captured connections:', connections);
```

查看浏览器控制台中的 WebSocket 消息。

## 许可证

MIT License
