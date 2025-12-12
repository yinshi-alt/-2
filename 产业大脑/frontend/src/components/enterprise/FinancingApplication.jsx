import React, { useState, useEffect } from 'react'
import { Card, Form, Input, Select, DatePicker, Button, message, Divider, Modal } from 'antd'
import { FileTextOutlined, CheckCircleOutlined } from '@ant-design/icons'
import moment from 'moment'
import GuideModal from '../GuideModal'

const { Option } = Select
const { TextArea } = Input

const FinancingApplication = ({ onApplyComplete }) => {
  const [form] = Form.useForm()
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [chainData, setChainData] = useState(null)
  const [guideVisible, setGuideVisible] = useState(false)

  // 模拟从链上获取存证数据
  useEffect(() => {
    // 实际项目中，这里会调用API获取链上数据
    const mockChainData = {
      enterpriseName: '示例企业有限公司',
      creditRating: 'A级',
      totalTransactions: '125笔',
      totalAmount: '5,230,000元'
    }
    setChainData(mockChainData)
    // 自动填充表单数据
    form.setFieldsValue({
      enterpriseName: mockChainData.enterpriseName,
      creditRating: mockChainData.creditRating
    })
  }, [form])

  // 融资申请引导步骤
  const guideSteps = [
    {
      title: '基本信息',
      description: '系统会自动从链上获取企业基本信息，无需手动填写'
    },
    {
      title: '融资信息',
      description: '请填写融资金额、用途、还款期限等信息'
    },
    {
      title: '提交申请',
      description: '点击提交按钮后，系统将自动将申请提交到链上，银行将在10分钟内完成审核'
    }
  ]

  // 组件加载时显示引导弹窗
  useEffect(() => {
    // 检查用户是否已查看过引导
    const seen = localStorage.getItem('enterprise-financing-guide')
    if (!seen) {
      setGuideVisible(true)
    }
  }, [])

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      // 模拟提交融资申请
      await new Promise(resolve => setTimeout(resolve, 1500))
      message.success('融资申请提交成功！')
      setVisible(true)
      form.resetFields()
      // 申请完成后调用回调函数
      if (onApplyComplete) {
        onApplyComplete()
      }
    } catch (error) {
      message.error('融资申请提交失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="financing-application">
      <Card title="融资申请" className="main-card">
        {chainData && (
          <div className="chain-data">
            <h4>链上存证数据 <CheckCircleOutlined style={{ color: '#52c41a', marginLeft: 8 }} /></h4>
            <div className="data-grid">
              <div className="data-item">
                <span className="label">企业名称：</span>
                <span className="value">{chainData.enterpriseName}</span>
              </div>
              <div className="data-item">
                <span className="label">信用评级：</span>
                <span className="value">{chainData.creditRating}</span>
              </div>
              <div className="data-item">
                <span className="label">交易笔数：</span>
                <span className="value">{chainData.totalTransactions}</span>
              </div>
              <div className="data-item">
                <span className="label">交易总额：</span>
                <span className="value">{chainData.totalAmount}</span>
              </div>
            </div>
            <Divider />
          </div>
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="application-form"
        >
          <Form.Item
            name="enterpriseName"
            label="企业名称"
            rules={[{ required: true, message: '请输入企业名称' }]}
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="creditRating"
            label="信用评级"
            rules={[{ required: true, message: '请选择信用评级' }]}
          >
            <Select disabled>
              <Option value="A级">A级</Option>
              <Option value="B级">B级</Option>
              <Option value="C级">C级</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="financingAmount"
            label="融资金额（元）"
            rules={[{ required: true, message: '请输入融资金额' }]}
          >
            <Input type="number" placeholder="请输入融资金额" />
          </Form.Item>

          <Form.Item
            name="financingPurpose"
            label="融资用途"
            rules={[{ required: true, message: '请输入融资用途' }]}
          >
            <TextArea rows={3} placeholder="请详细说明融资用途" />
          </Form.Item>

          <Form.Item
            name="repaymentPeriod"
            label="还款期限"
            rules={[{ required: true, message: '请选择还款期限' }]}
          >
            <Select placeholder="请选择还款期限">
              <Option value="3个月">3个月</Option>
              <Option value="6个月">6个月</Option>
              <Option value="12个月">12个月</Option>
              <Option value="24个月">24个月</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="guaranteeType"
            label="担保方式"
            rules={[{ required: true, message: '请选择担保方式' }]}
          >
            <Select placeholder="请选择担保方式" mode="multiple">
              <Option value="质押">质押</Option>
              <Option value="抵押">抵押</Option>
              <Option value="信用">信用</Option>
              <Option value="保证">保证</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="contactPerson"
            label="联系人"
            rules={[{ required: true, message: '请输入联系人姓名' }]}
          >
            <Input placeholder="请输入联系人姓名" />
          </Form.Item>

          <Form.Item
            name="contactPhone"
            label="联系电话"
            rules={[{ required: true, message: '请输入联系电话' }]}
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large">
              提交融资申请
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Modal
        title="申请成功"
        visible={visible}
        onCancel={() => setVisible(false)}
        footer={[
          <Button key="ok" type="primary" onClick={() => setVisible(false)}>
            确定
          </Button>
        ]}
      >
        <div className="success-content">
          <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
          <h3>融资申请已成功提交！</h3>
          <p>您的申请编号：FIN-{Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}</p>
          <p>预计审核时间：10分钟内</p>
          <p>您可以在「进度查询」页面查看申请进度</p>
        </div>
      </Modal>

      {/* 操作引导弹窗 */}
      <GuideModal
        visible={guideVisible}
        onClose={() => setGuideVisible(false)}
        title="融资申请操作引导"
        steps={guideSteps}
        storageKey="enterprise-financing-guide"
      />
    </div>
  )
}

export default FinancingApplication