# 恶意流量智能分析与攻击溯源系统 API 接口文档

## 目录
- [1. 系统指标相关接口](#1-系统指标相关接口)
- [2. 安全事件管理接口](#2-安全事件管理接口)
- [3. 实时流量分析接口](#3-实时流量分析接口)
- [4. 攻击溯源相关接口](#4-攻击溯源相关接口)
- [5. 模型与策略配置接口](#5-模型与策略配置接口)
- [6. 报告与审计接口](#6-报告与审计接口)
- [7. 通用数据结构](#7-通用数据结构)

---

## 1. 系统指标相关接口

### 1.1 获取系统实时指标

| 项目 | 内容 |
|------|------|
| **URL** | `/api/metrics/realtime` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取系统实时性能指标，包括吞吐量、CPU使用率、检测指标等 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `throughput` | number | 浮点数，保留2位小数 | 实时吞吐量 (Mfps) |
| `bandwidth` | number | 整数 | 带宽 (Gbps) |
| `cpuUsage` | number | 浮点数 | CPU使用率 (%) |
| `engineLoad` | number | 浮点数 | 深度学习引擎负载 (%) |
| `legalTrafficRate` | number | 浮点数，保留1位小数 | 合法流量通过率 (%) |
| `falsePositiveRate` | number | 浮点数，保留2位小数 | 误报率 (%) |
| `falseNegativeRate` | number | 浮点数，保留2位小数 | 漏报率 (%) |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "throughput": 7.44,
    "bandwidth": 10,
    "cpuUsage": 2318.5,
    "engineLoad": 85.2,
    "legalTrafficRate": 92.0,
    "falsePositiveRate": 0.81,
    "falseNegativeRate": 0.9
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 1.2 获取攻击统计数据

| 项目 | 内容 |
|------|------|
| **URL** | `/api/metrics/attack-stats` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取不同严重性级别的攻击事件统计数据 |

**请求参数：**

| 参数名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `timeRange` | string | 否 | `1h/24h/7d/30d` | 时间范围，默认24h |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `total` | number | 整数 | 总攻击事件数 |
| `critical` | number | 整数 | 严重级别攻击数 |
| `high` | number | 整数 | 高危级别攻击数 |
| `medium` | number | 整数 | 中等级别攻击数 |
| `low` | number | 整数 | 低危级别攻击数 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 156,
    "critical": 12,
    "high": 28,
    "medium": 67,
    "low": 49
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 1.3 获取地理位置攻击分布

| 项目 | 内容 |
|------|------|
| **URL** | `/api/metrics/geo-distribution` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取攻击来源的地理位置分布数据 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `country` | string | 字符串 | 国家名称 |
| `city` | string | 字符串 | 城市名称 |
| `lat` | number | 浮点数，保留4位小数 | 纬度 |
| `lng` | number | 浮点数，保留4位小数 | 经度 |
| `ip` | string | IP地址格式 | 代表性IP地址 |
| `attackCount` | number | 整数 | 攻击次数 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "country": "中国",
      "city": "北京",
      "lat": 39.9042,
      "lng": 116.4074,
      "ip": "203.195.147.89",
      "attackCount": 45
    },
    {
      "country": "美国",
      "city": "纽约",
      "lat": 40.7128,
      "lng": -74.0060,
      "ip": "185.220.101.23",
      "attackCount": 32
    }
  ],
  "timestamp": "2025-10-01T12:00:00Z"
}
```

---

## 2. 安全事件管理接口

### 2.1 获取安全事件列表

| 项目 | 内容 |
|------|------|
| **URL** | `/api/events` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取安全事件列表，支持分页和过滤 |

**请求参数：**

| 参数名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `page` | number | 否 | 正整数，默认1 | 页码 |
| `pageSize` | number | 否 | 正整数，默认20 | 每页条数 |
| `severity` | string | 否 | `critical/high/medium/low` | 严重性过滤 |
| `status` | string | 否 | `new/investigating/resolved` | 状态过滤 |
| `attackType` | string | 否 | 字符串 | 攻击类型过滤 |
| `sourceIp` | string | 否 | IP地址格式 | 源IP过滤 |
| `startTime` | string | 否 | ISO 8601 | 开始时间 |
| `endTime` | string | 否 | ISO 8601 | 结束时间 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `id` | string | 字符串 | 事件唯一标识 |
| `timestamp` | string | ISO 8601 | 事件发生时间 |
| `severity` | string | `critical/high/medium/low` | 严重性级别 |
| `attackType` | string | 字符串 | 攻击类型 |
| `sourceIp` | string | IP地址格式 | 源IP地址 |
| `destinationIp` | string | IP地址格式 | 目标IP地址 |
| `status` | string | `new/investigating/resolved` | 处理状态 |
| `responseStrategy` | string | 字符串 | 响应策略 |
| `description` | string | 字符串 | 事件描述 |
| `detectionModel` | string | 字符串 | 检测模型名称 |
| `evidence` | array | 字符串数组 | 证据列表 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 156,
    "page": 1,
    "pageSize": 20,
    "events": [
      {
        "id": "event_001",
        "timestamp": "2025-10-01T10:30:00Z",
        "severity": "critical",
        "attackType": "HTTP/2 DoS",
        "sourceIp": "45.148.10.78",
        "destinationIp": "192.168.1.10",
        "status": "investigating",
        "responseStrategy": "基于DDPG算法自动限速",
        "description": "检测到HTTP/2 DoS攻击，源IP: 45.148.10.78，目标IP: 192.168.1.10",
        "detectionModel": "CNN卷积网络",
        "evidence": [
          "TCP流量均值异常",
          "连接频率超出阈值",
          "HTTP/2帧结构异常"
        ]
      }
    ]
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 2.2 获取单个安全事件详情

| 项目 | 内容 |
|------|------|
| **URL** | `/api/events/{eventId}` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取指定事件的详细信息 |

**路径参数：**

| 参数名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `eventId` | string | 是 | 字符串 | 事件ID |

**响应数据格式同2.1中的单个事件对象**

### 2.3 更新安全事件状态

| 项目 | 内容 |
|------|------|
| **URL** | `/api/events/{eventId}/status` |
| **请求方式** | PUT |
| **数据类型** | JSON |
| **功能概述** | 更新安全事件的处理状态 |

**请求体：**

| 字段名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `status` | string | 是 | `new/investigating/resolved` | 新状态 |
| `comment` | string | 否 | 字符串 | 操作备注 |

**请求示例：**
```json
{
  "status": "resolved",
  "comment": "攻击已被成功缓解，威胁消除"
}
```

### 2.4 执行缓解策略

| 项目 | 内容 |
|------|------|
| **URL** | `/api/events/{eventId}/mitigate` |
| **请求方式** | POST |
| **数据类型** | JSON |
| **功能概述** | 对指定事件执行自动或手动缓解策略 |

**请求体：**

| 字段名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `strategyType` | string | 是 | `auto/manual` | 策略类型 |
| `strategyId` | string | 条件必填 | 字符串 | 手动策略时的策略ID |
| `parameters` | object | 否 | 对象 | 策略参数 |

**请求示例：**
```json
{
  "strategyType": "auto",
  "parameters": {
    "severity": "high",
    "autoBlock": true
  }
}
```

---

## 3. 实时流量分析接口

### 3.1 获取实时流量数据

| 项目 | 内容 |
|------|------|
| **URL** | `/api/traffic/realtime` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取实时网络流量数据流 |

**请求参数：**

| 参数名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `limit` | number | 否 | 正整数，默认100 | 返回记录数限制 |
| `protocol` | string | 否 | `TCP/UDP/HTTP/HTTPS/DNS/FTP` | 协议过滤 |
| `maliciousOnly` | boolean | 否 | true/false | 仅返回恶意流量 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `timestamp` | string | ISO 8601 | 流量时间戳 |
| `sourceIp` | string | IP地址格式 | 源IP地址 |
| `destinationIp` | string | IP地址格式 | 目标IP地址 |
| `protocol` | string | 字符串 | 协议类型 |
| `port` | number | 1-65535 | 端口号 |
| `bytesTransferred` | number | 正整数 | 传输字节数 |
| `packetsCount` | number | 正整数 | 数据包数量 |
| `isMalicious` | boolean | true/false | 是否为恶意流量 |
| `confidence` | number | 0-1浮点数，保留3位小数 | 检测置信度 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "timestamp": "2025-10-01T12:00:00.123Z",
      "sourceIp": "192.168.1.100",
      "destinationIp": "192.168.1.10",
      "protocol": "TCP",
      "port": 80,
      "bytesTransferred": 1024,
      "packetsCount": 5,
      "isMalicious": false,
      "confidence": 0.156
    },
    {
      "timestamp": "2025-10-01T12:00:00.456Z",
      "sourceIp": "45.148.10.78",
      "destinationIp": "192.168.1.20",
      "protocol": "UDP",
      "port": 53,
      "bytesTransferred": 2048,
      "packetsCount": 12,
      "isMalicious": true,
      "confidence": 0.934
    }
  ],
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 3.2 获取流量统计数据

| 项目 | 内容 |
|------|------|
| **URL** | `/api/traffic/statistics` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取流量统计分析数据 |

**请求参数：**

| 参数名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `timeRange` | string | 否 | `1h/24h/7d` | 统计时间范围 |
| `groupBy` | string | 否 | `protocol/hour/day` | 分组方式 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `totalTraffic` | number | 整数 | 总流量数 |
| `maliciousTraffic` | number | 整数 | 恶意流量数 |
| `totalBytes` | number | 整数 | 总字节数 |
| `totalPackets` | number | 整数 | 总包数量 |
| `protocolDistribution` | object | 对象 | 协议分布统计 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalTraffic": 15678,
    "maliciousTraffic": 234,
    "totalBytes": 1567890123,
    "totalPackets": 456789,
    "protocolDistribution": {
      "TCP": 8900,
      "UDP": 3456,
      "HTTP": 2134,
      "HTTPS": 1188
    }
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

---

## 4. 攻击溯源相关接口

### 4.1 启动攻击溯源

| 项目 | 内容 |
|------|------|
| **URL** | `/api/traceback/start` |
| **请求方式** | POST |
| **数据类型** | JSON |
| **功能概述** | 启动攻击路径溯源分析 |

**请求体：**

| 字段名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `eventId` | string | 是 | 字符串 | 关联的安全事件ID |
| `targetIp` | string | 是 | IP地址格式 | 目标IP地址 |
| `attackType` | string | 是 | 字符串 | 攻击类型 |
| `tracebackMethod` | string | 否 | `dppm/ttl/hybrid` | 溯源方法，默认hybrid |

**请求示例：**
```json
{
  "eventId": "event_001",
  "targetIp": "192.168.1.10",
  "attackType": "DDoS",
  "tracebackMethod": "dppm"
}
```

**响应示例：**
```json
{
  "code": 200,
  "message": "溯源任务已启动",
  "data": {
    "tracebackId": "traceback_001",
    "status": "started",
    "estimatedTime": 300
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 4.2 获取攻击路径

| 项目 | 内容 |
|------|------|
| **URL** | `/api/traceback/{tracebackId}/path` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取重构的攻击路径信息 |

**响应数据字段：**

**节点数据 (nodes):**
| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `id` | string | 字符串 | 节点唯一标识 |
| `ip` | string | IP地址格式 | IP地址 |
| `type` | string | `attacker/victim/reflector/honeypot` | 节点类型 |
| `label` | string | 字符串 | 节点标签 |
| `country` | string | 字符串 | 所属国家 |

**边数据 (edges):**
| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `source` | string | 字符串 | 源节点ID |
| `target` | string | 字符串 | 目标节点ID |
| `type` | string | `direct/reflected/compromised` | 连接类型 |
| `weight` | number | 0-1浮点数 | 连接权重 |
| `protocol` | string | 字符串 | 使用协议 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "nodes": [
      {
        "id": "attacker_1",
        "ip": "45.148.10.78",
        "type": "attacker",
        "label": "攻击者",
        "country": "俄罗斯"
      },
      {
        "id": "reflector_1",
        "ip": "203.195.147.89",
        "type": "reflector",
        "label": "反射节点1",
        "country": "中国"
      }
    ],
    "edges": [
      {
        "source": "attacker_1",
        "target": "reflector_1",
        "type": "direct",
        "weight": 0.8,
        "protocol": "UDP"
      }
    ]
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 4.3 获取诱饵系统状态

| 项目 | 内容 |
|------|------|
| **URL** | `/api/honeypots` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取所有诱饵系统的状态信息 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `id` | string | 字符串 | 诱饵系统ID |
| `name` | string | 字符串 | 诱饵系统名称 |
| `type` | string | `high-interaction/low-interaction` | 交互类型 |
| `status` | string | `active/inactive` | 运行状态 |
| `interactions` | number | 整数 | 交互次数 |
| `averageDwellTime` | number | 浮点数，保留1位小数 | 平均驻留时间(分钟) |
| `lastInteraction` | string | ISO 8601 | 最后交互时间 |
| `location` | string | IP地址格式 | 部署位置 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "honeypot_1",
      "name": "高交互SSH诱饵",
      "type": "high-interaction",
      "status": "active",
      "interactions": 15,
      "averageDwellTime": 8.3,
      "lastInteraction": "2025-10-01T11:30:00Z",
      "location": "192.168.1.100"
    }
  ],
  "timestamp": "2025-10-01T12:00:00Z"
}
```

---

## 5. 模型与策略配置接口

### 5.1 获取深度学习模型列表

| 项目 | 内容 |
|------|------|
| **URL** | `/api/models` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取所有深度学习检测模型的状态和性能信息 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `id` | string | 字符串 | 模型唯一标识 |
| `name` | string | 字符串 | 模型名称 |
| `type` | string | `CNN/LSTM/GRU/CNN-Transformer` | 模型类型 |
| `status` | string | `online/warning/offline` | 运行状态 |
| `accuracy` | number | 浮点数，保留1位小数 | 准确率(%) |
| `lastUpdate` | string | ISO 8601 | 最后更新时间 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "cnn-1",
      "name": "CNN卷积网络",
      "type": "CNN",
      "status": "online",
      "accuracy": 96.5,
      "lastUpdate": "2025-10-01T08:00:00Z"
    },
    {
      "id": "lstm-1", 
      "name": "LSTM时序模型",
      "type": "LSTM",
      "status": "online",
      "accuracy": 94.2,
      "lastUpdate": "2025-10-01T08:00:00Z"
    },
    {
      "id": "transformer-1",
      "name": "CNN-Transformer混合架构", 
      "type": "CNN-Transformer",
      "status": "warning",
      "accuracy": 98.1,
      "lastUpdate": "2025-10-01T08:00:00Z"
    }
  ],
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 5.2 获取缓解策略列表

| 项目 | 内容 |
|------|------|
| **URL** | `/api/strategies` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取所有自动缓解策略的配置信息 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `id` | string | 字符串 | 策略唯一标识 |
| `name` | string | 字符串 | 策略名称 |
| `type` | string | `rate-limit/block-ip/isolate-asset/sdn-flow` | 策略类型 |
| `conditions` | array | 字符串数组 | 触发条件列表 |
| `actions` | array | 字符串数组 | 执行动作列表 |
| `isActive` | boolean | true/false | 是否启用 |
| `successRate` | number | 浮点数，保留1位小数 | 成功率(%) |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "ms-001",
      "name": "DDoS流量限制",
      "type": "rate-limit",
      "conditions": [
        "检测到DDoS攻击",
        "流量峰值 > 1000 Mbps"
      ],
      "actions": [
        "限制源IP流量",
        "触发告警"
      ],
      "isActive": true,
      "successRate": 95.6
    }
  ],
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 5.3 更新模型状态

| 项目 | 内容 |
|------|------|
| **URL** | `/api/models/{modelId}/status` |
| **请求方式** | PUT |
| **数据类型** | JSON |
| **功能概述** | 启用或禁用指定的深度学习模型 |

**请求体：**

| 字段名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `status` | string | 是 | `online/offline` | 目标状态 |

### 5.4 创建/更新缓解策略

| 项目 | 内容 |
|------|------|
| **URL** | `/api/strategies` (POST) / `/api/strategies/{strategyId}` (PUT) |
| **请求方式** | POST / PUT |
| **数据类型** | JSON |
| **功能概述** | 创建新策略或更新现有策略 |

**请求体：**

| 字段名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `name` | string | 是 | 字符串 | 策略名称 |
| `type` | string | 是 | `rate-limit/block-ip/isolate-asset/sdn-flow` | 策略类型 |
| `conditions` | array | 是 | 字符串数组 | 触发条件 |
| `actions` | array | 是 | 字符串数组 | 执行动作 |
| `isActive` | boolean | 否 | true/false | 是否启用，默认true |

---

## 6. 报告与审计接口

### 6.1 生成安全报告

| 项目 | 内容 |
|------|------|
| **URL** | `/api/reports/generate` |
| **请求方式** | POST |
| **数据类型** | JSON |
| **功能概述** | 生成指定时间范围的安全分析报告 |

**请求体：**

| 字段名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `reportType` | string | 是 | `security/performance/compliance` | 报告类型 |
| `startTime` | string | 是 | ISO 8601 | 开始时间 |
| `endTime` | string | 是 | ISO 8601 | 结束时间 |
| `format` | string | 否 | `json/pdf/excel` | 输出格式，默认json |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `reportId` | string | 字符串 | 报告唯一标识 |
| `totalEvents` | number | 整数 | 总事件数 |
| `resolvedEvents` | number | 整数 | 已解决事件数 |
| `topAttackTypes` | array | 对象数组 | 主要攻击类型统计 |
| `systemEffectiveness` | object | 对象 | 系统效能指标 |
| `downloadUrl` | string | URL格式 | 报告下载链接(非JSON格式) |

**响应示例：**
```json
{
  "code": 200,
  "message": "报告生成成功",
  "data": {
    "reportId": "report_001",
    "period": {
      "start": "2025-09-24T00:00:00Z",
      "end": "2025-10-01T00:00:00Z"
    },
    "totalEvents": 156,
    "resolvedEvents": 142,
    "topAttackTypes": [
      {
        "type": "HTTP/2 DoS",
        "count": 35
      },
      {
        "type": "加密恶意流量",
        "count": 25
      }
    ],
    "systemEffectiveness": {
      "detectionRate": 98.5,
      "responseTime": 2.3,
      "mitigationSuccess": 94.2
    },
    "downloadUrl": "https://api.example.com/reports/download/report_001.pdf"
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 6.2 获取操作审计日志

| 项目 | 内容 |
|------|------|
| **URL** | `/api/audit/logs` |
| **请求方式** | GET |
| **数据类型** | JSON |
| **功能概述** | 获取系统操作审计日志 |

**请求参数：**

| 参数名 | 类型 | 必填 | 格式 | 说明 |
|--------|------|------|------|------|
| `page` | number | 否 | 正整数，默认1 | 页码 |
| `pageSize` | number | 否 | 正整数，默认50 | 每页条数 |
| `user` | string | 否 | 字符串 | 用户过滤 |
| `action` | string | 否 | 字符串 | 操作类型过滤 |
| `startTime` | string | 否 | ISO 8601 | 开始时间 |
| `endTime` | string | 否 | ISO 8601 | 结束时间 |

**响应数据字段：**

| 字段名 | 类型 | 格式 | 说明 |
|--------|------|------|------|
| `id` | string | 字符串 | 日志唯一标识 |
| `timestamp` | string | ISO 8601 | 操作时间 |
| `user` | string | 字符串 | 操作用户 |
| `action` | string | 字符串 | 操作类型 |
| `target` | string | 字符串 | 操作目标 |
| `result` | string | `success/failed` | 操作结果 |
| `details` | string | 字符串 | 详细描述 |
| `ipAddress` | string | IP地址格式 | 操作来源IP |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 1234,
    "page": 1,
    "pageSize": 50,
    "logs": [
      {
        "id": "audit_001",
        "timestamp": "2025-10-01T11:50:00Z",
        "user": "管理员",
        "action": "修改缓解策略",
        "target": "高频连接限制",
        "result": "success",
        "details": "调整连接频率阈值从100/秒到50/秒",
        "ipAddress": "192.168.1.200"
      }
    ]
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

---

## 7. 通用数据结构

### 7.1 统一响应格式

所有API接口都采用统一的响应格式：

```json
{
  "code": 200,           // 状态码：200-成功，400-客户端错误，500-服务器错误
  "message": "success",  // 响应消息
  "data": {},           // 响应数据，格式根据具体接口而定
  "timestamp": "2025-10-01T12:00:00Z"  // 响应时间戳
}
```

### 7.2 错误响应格式

```json
{
  "code": 400,
  "message": "参数错误",
  "error": {
    "field": "severity",
    "reason": "invalid_value",
    "details": "severity 字段只能是 critical, high, medium, low 之一"
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

### 7.3 分页响应格式

对于支持分页的接口，响应数据中包含分页信息：

```json
{
  "total": 156,      // 总记录数
  "page": 1,         // 当前页码
  "pageSize": 20,    // 每页大小
  "totalPages": 8,   // 总页数
  "data": []         // 当前页数据
}
```

### 7.4 实时数据推送 (WebSocket)

对于实时数据更新，系统提供WebSocket接口：

**连接地址：** `ws://localhost:8080/api/ws`

**订阅消息格式：**
```json
{
  "action": "subscribe",
  "topics": ["metrics", "events", "traffic"]
}
```

**推送消息格式：**
```json
{
  "topic": "metrics",
  "data": {
    "throughput": 7.44,
    "cpuUsage": 2318.5
  },
  "timestamp": "2025-10-01T12:00:00Z"
}
```

---

## 8. 环境配置

### 8.1 开发环境
- 基础URL: `http://localhost:8080`
- WebSocket: `ws://localhost:8080`

### 8.2 生产环境
- 基础URL: `https://api.traffic-analysis.com`
- WebSocket: `wss://api.traffic-analysis.com`

---

*本文档版本: v1.0*  
*最后更新: 2025-10-01*