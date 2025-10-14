import { exec } from 'child_process';
import cors from 'cors';
import express from 'express';
import http from 'http';
import os from 'os';
import { promisify } from 'util';
import { WebSocketServer } from 'ws';

const execAsync = promisify(exec);
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// 存储最近的流量数据
let trafficHistory = [];
const MAX_HISTORY = 1000;

// 获取网络接口信息
function getNetworkInterfaces() {
  const interfaces = os.networkInterfaces();
  const result = [];
  
  for (const [name, addrs] of Object.entries(interfaces)) {
    if (addrs) {
      for (const addr of addrs) {
        if (addr.family === 'IPv4' && !addr.internal) {
          result.push({
            name,
            address: addr.address,
            netmask: addr.netmask,
            mac: addr.mac
          });
        }
      }
    }
  }
  
  return result;
}

// 监控网络连接 - Windows使用netstat
async function captureNetworkConnections() {
  try {
    // Windows: 使用 netstat 命令
    const { stdout } = await execAsync('netstat -n -o -p TCP');
    const lines = stdout.split('\n').slice(4); // 跳过标题行
    
    const connections = [];
    
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 5) {
        const [protocol, localAddr, foreignAddr, state, pid] = parts;
        
        if (localAddr && foreignAddr) {
          const [sourceIp, sourcePort] = localAddr.split(':');
          const [destinationIp, destinationPort] = foreignAddr.split(':');
          
          if (sourceIp && destinationIp && destinationPort !== '*') {
            connections.push({
              protocol: protocol || 'TCP',
              sourceIp,
              sourcePort: parseInt(sourcePort) || 0,
              destinationIp,
              destinationPort: parseInt(destinationPort) || 0,
              state,
              pid: parseInt(pid) || 0
            });
          }
        }
      }
    }
    
    return connections;
  } catch (error) {
    console.error('Error capturing connections:', error.message);
    return [];
  }
}

// 检测恶意流量的简单规则
function analyzeThreat(connection) {
  let isMalicious = false;
  let confidence = 0.1;
  
  // 简单的威胁检测规则
  const suspiciousPorts = [23, 135, 139, 445, 1433, 3306, 3389, 5900, 6379];
  const commonPorts = [80, 443, 53, 22, 21, 25, 110, 143, 993, 995];
  
  // 检查可疑端口
  if (suspiciousPorts.includes(connection.destinationPort)) {
    isMalicious = true;
    confidence = 0.7;
  }
  
  // 检查外部IP连接到非常见端口
  if (!connection.destinationIp.startsWith('192.168.') && 
      !connection.destinationIp.startsWith('10.') &&
      !connection.destinationIp.startsWith('172.') &&
      !commonPorts.includes(connection.destinationPort)) {
    confidence = Math.min(confidence + 0.2, 0.9);
  }
  
  // 检查大量连接到同一IP
  const sameIpCount = trafficHistory.filter(
    t => t.destinationIp === connection.destinationIp
  ).length;
  
  if (sameIpCount > 10) {
    confidence = Math.min(confidence + 0.15, 0.95);
  }
  
  return { isMalicious, confidence };
}

// 估算字节数和包数量（基于连接状态）
function estimateTrafficMetrics(connection) {
  const stateMultipliers = {
    'ESTABLISHED': { bytes: 5000, packets: 50 },
    'TIME_WAIT': { bytes: 1000, packets: 10 },
    'CLOSE_WAIT': { bytes: 500, packets: 5 },
    'SYN_SENT': { bytes: 100, packets: 1 },
    'SYN_RECEIVED': { bytes: 100, packets: 1 },
    'FIN_WAIT_1': { bytes: 200, packets: 2 },
    'FIN_WAIT_2': { bytes: 200, packets: 2 },
    'CLOSING': { bytes: 100, packets: 1 },
    'LAST_ACK': { bytes: 100, packets: 1 }
  };
  
  const multiplier = stateMultipliers[connection.state] || { bytes: 100, packets: 1 };
  
  return {
    bytesTransferred: Math.floor(Math.random() * multiplier.bytes * 2),
    packetsCount: Math.floor(Math.random() * multiplier.packets * 2) + 1
  };
}

// 处理流量数据
function processTrafficData(connections) {
  const trafficData = [];
  
  for (const conn of connections) {
    const { isMalicious, confidence } = analyzeThreat(conn);
    const metrics = estimateTrafficMetrics(conn);
    
    const traffic = {
      timestamp: new Date().toISOString(),
      sourceIp: conn.sourceIp,
      destinationIp: conn.destinationIp,
      protocol: conn.protocol,
      port: conn.destinationPort,
      bytesTransferred: metrics.bytesTransferred,
      packetsCount: metrics.packetsCount,
      isMalicious,
      confidence,
      state: conn.state,
      pid: conn.pid
    };
    
    trafficData.push(traffic);
  }
  
  // 更新历史记录
  trafficHistory = [...trafficHistory, ...trafficData].slice(-MAX_HISTORY);
  
  return trafficData;
}

// WebSocket连接处理
wss.on('connection', (ws) => {
  console.log('Client connected');
  
  // 发送初始历史数据
  ws.send(JSON.stringify({
    type: 'history',
    data: trafficHistory.slice(-100)
  }));
  
  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

// 定期捕获网络流量并广播
let captureInterval;

function startCapture() {
  if (captureInterval) {
    clearInterval(captureInterval);
  }
  
  captureInterval = setInterval(async () => {
    try {
      const connections = await captureNetworkConnections();
      const trafficData = processTrafficData(connections);
      
      // 广播给所有连接的客户端
      const message = JSON.stringify({
        type: 'traffic',
        data: trafficData
      });
      
      wss.clients.forEach((client) => {
        if (client.readyState === 1) { // OPEN
          client.send(message);
        }
      });
    } catch (error) {
      console.error('Capture error:', error);
    }
  }, 2000); // 每2秒捕获一次
}

// REST API端点
app.get('/api/interfaces', (req, res) => {
  const interfaces = getNetworkInterfaces();
  res.json(interfaces);
});

app.get('/api/traffic/history', (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  res.json(trafficHistory.slice(-limit));
});

app.get('/api/traffic/stats', (req, res) => {
  const maliciousCount = trafficHistory.filter(t => t.isMalicious).length;
  const totalBytes = trafficHistory.reduce((sum, t) => sum + t.bytesTransferred, 0);
  const totalPackets = trafficHistory.reduce((sum, t) => sum + t.packetsCount, 0);
  
  const protocolStats = trafficHistory.reduce((acc, t) => {
    acc[t.protocol] = (acc[t.protocol] || 0) + 1;
    return acc;
  }, {});
  
  res.json({
    totalConnections: trafficHistory.length,
    maliciousCount,
    normalCount: trafficHistory.length - maliciousCount,
    totalBytes,
    totalPackets,
    protocolStats
  });
});

app.post('/api/capture/start', (req, res) => {
  startCapture();
  res.json({ status: 'started', message: 'Traffic capture started' });
});

app.post('/api/capture/stop', (req, res) => {
  if (captureInterval) {
    clearInterval(captureInterval);
    captureInterval = null;
  }
  res.json({ status: 'stopped', message: 'Traffic capture stopped' });
});

// 启动服务器
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server running on ws://localhost:${PORT}`);
  
  // 自动开始捕获
  startCapture();
  
  // 显示网络接口
  const interfaces = getNetworkInterfaces();
  console.log('\nAvailable network interfaces:');
  interfaces.forEach(iface => {
    console.log(`  - ${iface.name}: ${iface.address}`);
  });
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  if (captureInterval) {
    clearInterval(captureInterval);
  }
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
