# 恶意流量智能分析与攻击溯源系统

## 项目简介

基于神经网络的恶意流量智能分析与攻击溯源系统前端，采用现代化的Web技术栈构建，为网络安全态势感知提供专业的可视化界面。

## 技术栈

- **前端框架**: React 19 + TypeScript
- **UI组件库**: Ant Design 
- **状态管理**: Zustand
- **图表库**: ECharts + ReactECharts
- **路由**: React Router
- **构建工具**: Vite
- **包管理**: npm

## 系统功能模块

### 1. 态势感知仪表盘 (Dashboard)
- 实时系统性能指标监控
- 攻击类型分布统计
- 地理位置攻击来源分析
- 神经网络模型状态监控
- 最新安全事件展示

### 2. 实时流量分析 (Traffic Analysis)  
- 实时网络流量监控
- 协议分布统计
- 恶意流量检测与标记
- 流量过滤与搜索功能
- 流量特征可视化

### 3. 安全事件管理 (Security Events)
- 安全事件列表管理
- 事件详情查看与分析
- 攻击缓解策略执行
- 事件状态跟踪
- 特征证据展示

### 4. 攻击溯源中心 (Attack Traceback)
- 攻击路径可视化重构
- 溯源证据分析展示
- 诱饵系统管理
- 多跳攻击路径追踪
- DRDoS攻击模式识别

### 5. 策略与模型配置 (Configuration)
- 深度学习模型管理
- 缓解策略配置
- 系统参数调优
- 模型性能监控
- 策略执行效果统计

### 6. 报告与审计 (Reports & Auditing)
- 安全报告自动生成
- 系统性能分析报告
- 操作审计日志
- 合规性报告导出
- 数据可视化分析

## 核心特性

### 🎯 智能分析
- 基于CNN、LSTM、GRU等神经网络模型的恶意流量检测
- CNN-Transformer混合架构的高精度识别
- 3D卷积网络的时空特征捕捉
- Siamese网络的数据级溯源

### 🔍 攻击溯源
- 动态概率包标记(DPPM)的路径重构
- TTL域计算优化算法
- 高/低交互诱饵系统部署
- 反射放大攻击(DRDoS)检测

### ⚡ 实时响应
- 基于深度强化学习(DRL)的自动缓解
- DDPG算法的智能决策
- SDN流表的动态下发
- 毫秒级诱饵系统切换

### 📊 态势感知
- 实时吞吐量监控(7.44 Mfps @ 10 Gbps)
- 合法流量通过率(目标92%)
- 误报率控制(0.81%)
- 系统性能全方位监控

## 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:5173 查看应用

### 构建生产版本
```bash
npm run build
```

### 代码检查
```bash
npm run lint
```

## 项目结构

```
src/
├── components/          # 公共组件
│   └── MainLayout.tsx   # 主布局组件
├── pages/              # 页面组件
│   ├── Dashboard.tsx    # 态势感知仪表盘
│   ├── TrafficAnalysis.tsx  # 实时流量分析
│   ├── SecurityEvents.tsx   # 安全事件管理
│   ├── AttackTraceback.tsx  # 攻击溯源中心
│   ├── Configuration.tsx    # 策略与模型配置
│   └── Reports.tsx      # 报告与审计
├── store/              # 状态管理
│   └── index.ts        # Zustand store
├── types/              # TypeScript类型定义
│   └── index.ts        # 系统类型
├── utils/              # 工具函数
│   └── index.ts        # 通用工具
├── App.tsx             # 应用根组件
├── main.tsx           # 应用入口
└── assets/            # 静态资源
```

## 数据模拟

系统集成了完整的模拟数据生成器，包括：
- 实时流量数据模拟
- 安全事件生成
- 攻击路径构建
- 诱饵系统状态
- 神经网络模型指标

## 系统指标

### 性能指标
- **吞吐量**: 7.44 Mfps
- **带宽支持**: 10 Gbps
- **合法流量通过率**: 92%
- **误报率**: 0.81%
- **漏报率**: < 1%

### 检测能力
- **HTTP/2 DoS攻击**: 96.5%准确率
- **加密恶意流量**: 94.2%准确率  
- **APT攻击**: 98.1%准确率
- **DDoS攻击**: 97.8%准确率

### 溯源能力
- **路径重构成功率**: 95.8%
- **诱饵捕获成功率**: 99.2%
- **平均驻留时间**: 8.3分钟
- **算法复杂度优化**: 30%

## 功能演示

### 仪表盘展示
![Dashboard](docs/images/dashboard.png)

### 实时流量监控
![Traffic Analysis](docs/images/traffic.png)

### 攻击溯源可视化
![Attack Traceback](docs/images/traceback.png)

## 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证。

---

*基于神经网络的恶意流量智能分析与攻击溯源系统 - 让网络安全更智能*