import React, { useState, useEffect } from 'react';
import { Modal, Form, Radio, Input, Switch, InputNumber, Button, message, Space } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import { config, saveConfig, onConfigChange, type AppConfig } from '../config';

interface ConfigModalProps {
  open: boolean;
  onClose: () => void;
}

const ConfigModal: React.FC<ConfigModalProps> = ({ open, onClose }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [currentConfig, setCurrentConfig] = useState<AppConfig>(config);

  useEffect(() => {
    // 监听配置变化
    const unsubscribe = onConfigChange((newConfig) => {
      setCurrentConfig(newConfig);
      form.setFieldsValue(newConfig);
    });

    return unsubscribe;
  }, [form]);

  useEffect(() => {
    if (open) {
      form.setFieldsValue(currentConfig);
    }
  }, [open, currentConfig, form]);

  const handleSave = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      
      // 保存配置
      const newConfig = saveConfig(values);
      setCurrentConfig(newConfig);
      
      message.success('配置保存成功！');
      
      // 如果切换了数据源，提示用户刷新页面
      if (values.dataSource !== config.dataSource) {
        Modal.confirm({
          title: '数据源已切换',
          content: '为了确保数据正确加载，建议刷新页面。是否立即刷新？',
          onOk: () => {
            window.location.reload();
          },
        });
      }
      
      onClose();
    } catch (error) {
      console.error('保存配置失败:', error);
      message.error('保存配置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const defaultValues = {
      dataSource: 'mock' as const,
      apiBaseUrl: 'http://localhost:8080/api',
      debugMode: true,
      refreshInterval: 5000,
    };
    form.setFieldsValue(defaultValues);
  };

  const testApiConnection = async () => {
    try {
      setLoading(true);
      const apiUrl = form.getFieldValue('apiBaseUrl');
      
      // 测试API连接
      const response = await fetch(`${apiUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        message.success('API连接测试成功！');
      } else {
        message.error(`API连接失败: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error('API连接测试失败:', error);
      message.error('API连接测试失败，请检查网络和API地址');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <Space>
          <SettingOutlined />
          系统配置
        </Space>
      }
      open={open}
      onCancel={onClose}
      width={600}
      footer={[
        <Button key="reset" onClick={handleReset}>
          重置默认
        </Button>,
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="save" type="primary" loading={loading} onClick={handleSave}>
          保存配置
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={currentConfig}
      >
        <Form.Item
          label="数据源选择"
          name="dataSource"
          tooltip="选择使用模拟数据还是后端API数据"
        >
          <Radio.Group>
            <Radio.Button value="mock">模拟数据</Radio.Button>
            <Radio.Button value="api">后端API</Radio.Button>
          </Radio.Group>
        </Form.Item>

        <Form.Item
          label="API基础地址"
          name="apiBaseUrl"
          tooltip="后端API服务的基础URL地址"
          rules={[
            { required: true, message: '请输入API基础地址' },
            { type: 'url', message: '请输入有效的URL地址' }
          ]}
        >
          <Input.Group compact>
            <Input style={{ width: 'calc(100% - 80px)' }} placeholder="http://localhost:8080/api" />
            <Button 
              style={{ width: '80px' }} 
              onClick={testApiConnection}
              loading={loading}
            >
              测试
            </Button>
          </Input.Group>
        </Form.Item>

        <Form.Item
          label="调试模式"
          name="debugMode"
          tooltip="开启后将在控制台输出详细的调试信息"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>

        <Form.Item
          label="数据刷新间隔"
          name="refreshInterval"
          tooltip="实时数据的自动刷新间隔时间（毫秒）"
          rules={[
            { required: true, message: '请输入刷新间隔' },
            { type: 'number', min: 1000, message: '刷新间隔不能少于1秒' }
          ]}
        >
          <InputNumber
            style={{ width: '100%' }}
            min={1000}
            max={60000}
            step={1000}
            formatter={value => `${value} ms`}
            parser={value => Number(value?.replace(' ms', '') || '1000') as any}
          />
        </Form.Item>

        <div style={{ 
          padding: '12px', 
          backgroundColor: '#f6f6f6', 
          borderRadius: '6px',
          marginTop: '16px'
        }}>
          <h4 style={{ margin: '0 0 8px 0' }}>当前配置状态:</h4>
          <p style={{ margin: '4px 0' }}>
            <strong>数据源:</strong> {currentConfig.dataSource === 'mock' ? '模拟数据' : '后端API'}
          </p>
          <p style={{ margin: '4px 0' }}>
            <strong>API地址:</strong> {currentConfig.apiBaseUrl}
          </p>
          <p style={{ margin: '4px 0' }}>
            <strong>调试模式:</strong> {currentConfig.debugMode ? '开启' : '关闭'}
          </p>
          <p style={{ margin: '4px 0' }}>
            <strong>刷新间隔:</strong> {currentConfig.refreshInterval}ms
          </p>
        </div>
      </Form>
    </Modal>
  );
};

// 配置按钮组件
export const ConfigButton: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Button
        type="text"
        icon={<SettingOutlined />}
        onClick={() => setModalOpen(true)}
        title="系统配置"
      >
        配置
      </Button>
      <ConfigModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

export default ConfigModal;