# 测试后端流量监控服务

## 测试步骤

### 1. 启动后端服务

```cmd
cd server
npm install
npm start
```

你应该看到类似的输出：
```
Server running on port 3001
WebSocket server running on ws://localhost:3001

Available network interfaces:
  - 以太网: 192.168.1.100
  - WLAN: 192.168.0.50
```

### 2. 测试 REST API

在浏览器中打开以下 URL：

#### 获取网络接口
```
http://localhost:3001/api/interfaces
```

应该返回:
```json
[
  {
    "name": "以太网",
    "address": "192.168.1.100",
    "netmask": "255.255.255.0",
    "mac": "..."
  }
]
```

#### 获取历史流量
```
http://localhost:3001/api/traffic/history?limit=10
```

#### 获取统计数据
```
http://localhost:3001/api/traffic/stats
```

应该返回:
```json
{
  "totalConnections": 123,
  "maliciousCount": 5,
  "normalCount": 118,
  "totalBytes": 1234567,
  "totalPackets": 12345,
  "protocolStats": {
    "TCP": 100,
    "UDP": 23
  }
}
```

### 3. 测试 WebSocket

使用以下 HTML 文件测试 WebSocket 连接：

```html
<!DOCTYPE html>
<html>
<head>
  <title>WebSocket Test</title>
</head>
<body>
  <h1>WebSocket 流量监控测试</h1>
  <div id="status">连接中...</div>
  <div id="messages"></div>

  <script>
    const ws = new WebSocket('ws://localhost:3001');
    
    ws.onopen = () => {
      document.getElementById('status').textContent = '已连接';
      document.getElementById('status').style.color = 'green';
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const div = document.createElement('div');
      div.textContent = `收到 ${data.type} 消息: ${data.data.length} 条记录`;
      document.getElementById('messages').appendChild(div);
    };
    
    ws.onerror = (error) => {
      document.getElementById('status').textContent = '连接失败';
      document.getElementById('status').style.color = 'red';
    };
    
    ws.onclose = () => {
      document.getElementById('status').textContent = '连接关闭';
      document.getElementById('status').style.color = 'orange';
    };
  </script>
</body>
</html>
```

### 4. 使用 curl 测试

```cmd
REM 获取接口
curl http://localhost:3001/api/interfaces

REM 获取历史数据
curl http://localhost:3001/api/traffic/history?limit=5

REM 获取统计
curl http://localhost:3001/api/traffic/stats

REM 开始捕获
curl -X POST http://localhost:3001/api/capture/start

REM 停止捕获
curl -X POST http://localhost:3001/api/capture/stop
```

### 5. 生成测试流量

要看到实际的流量数据，你可以：

1. **浏览网站**: 打开多个网站
   ```cmd
   start https://www.baidu.com
   start https://www.github.com
   start https://www.stackoverflow.com
   ```

2. **下载文件**: 下载一些文件以产生流量

3. **使用 ping**: 
   ```cmd
   ping -t www.baidu.com
   ```

4. **运行其他网络应用**: 
   - 开启视频会议
   - 播放在线视频
   - 进行文件下载

### 6. 验证流量捕获

后端控制台应该显示捕获的连接，例如：
```
Captured connections: [
  {
    protocol: 'TCP',
    sourceIp: '192.168.1.100',
    sourcePort: 54321,
    destinationIp: '203.195.147.89',
    destinationPort: 443,
    state: 'ESTABLISHED',
    pid: 12345
  },
  ...
]
```

### 7. 验证前端显示

1. 启动前端应用
2. 进入"实时流量分析"页面
3. 应该看到:
   - 🟢 "流量监控服务已连接"
   - 实时流量图表有数据更新
   - 流量表格显示实际的网络连接

## 常见问题

### Q: 后端启动失败
A: 检查端口 3001 是否被占用:
```cmd
netstat -ano | findstr :3001
```

### Q: 没有捕获到流量
A: 
1. 确保有网络活动（打开网站、下载文件等）
2. 检查是否有防火墙阻止
3. 以管理员身份运行

### Q: WebSocket 连接失败
A:
1. 确认后端服务正在运行
2. 检查防火墙设置
3. 查看浏览器控制台错误

### Q: 数据不准确
A: 
- `netstat` 只能捕获活动连接的快照
- 字节数和包数是估算值
- 威胁检测基于简单规则

## 性能测试

### 测试并发连接

```javascript
// test-concurrent.js
const WebSocket = require('ws');

for (let i = 0; i < 10; i++) {
  const ws = new WebSocket('ws://localhost:3001');
  ws.on('message', (data) => {
    console.log(`Client ${i}: ${data.length} bytes`);
  });
}
```

运行:
```cmd
node test-concurrent.js
```

### 测试数据量

后端默认保留最近 1000 条记录，前端显示最近 100 条。

## 下一步

- [ ] 添加 Linux/Mac 支持
- [ ] 使用 pcap 库获取更详细的包信息
- [ ] 集成机器学习模型进行威胁检测
- [ ] 添加数据持久化（数据库）
- [ ] 实现用户认证
- [ ] 添加告警通知功能
