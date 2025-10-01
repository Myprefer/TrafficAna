import {
    BellOutlined,
    DashboardOutlined,
    ExclamationCircleOutlined,
    FileTextOutlined,
    LogoutOutlined,
    MonitorOutlined,
    SettingOutlined,
    ShareAltOutlined,
    UserOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Avatar, Badge, Dropdown, Layout, Menu, Space } from 'antd';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ConfigButton } from './ConfigModal';

const { Header, Sider, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems: MenuProps['items'] = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: '态势感知仪表盘',
    },
    {
      key: '/traffic',
      icon: <MonitorOutlined />,
      label: '实时流量分析',
    },
    {
      key: '/events',
      icon: <ExclamationCircleOutlined />,
      label: '安全事件管理',
    },
    {
      key: '/traceback',
      icon: <ShareAltOutlined />,
      label: '攻击溯源中心',
    },
    {
      key: '/config',
      icon: <SettingOutlined />,
      label: '策略与模型配置',
    },
    {
      key: '/reports',
      icon: <FileTextOutlined />,
      label: '报告与审计',
    },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人信息',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="dark"
        width={250}
        style={{
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 18,
            fontWeight: 'bold',
            borderBottom: '1px solid #333',
          }}
        >
          🛡️ 恶意流量分析系统
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ marginTop: 16 }}
        />
      </Sider>
      <Layout style={{ marginLeft: 250 }}>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            position: 'fixed',
            width: 'calc(100% - 250px)',
            zIndex: 1000,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 'bold', color: '#1890ff' }}>
            智能网络安全态势感知平台
          </div>
          <Space size="large">
            <ConfigButton />
            <Badge count={5} size="small">
              <BellOutlined style={{ fontSize: 18, color: '#666' }} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Avatar
                style={{ backgroundColor: '#1890ff', cursor: 'pointer' }}
                icon={<UserOutlined />}
              />
            </Dropdown>
          </Space>
        </Header>
        <Content
          style={{
            margin: '88px 24px 24px',
            padding: 24,
            background: '#f5f5f5',
            minHeight: 'calc(100vh - 112px)',
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;