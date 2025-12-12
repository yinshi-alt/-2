import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Steps, FloatButton, Progress } from 'antd'
import { CheckCircleOutlined, ClockCircleOutlined, SyncOutlined } from '@ant-design/icons'
import DataVerification from '../components/bank/DataVerification'
import RiskLevelView from '../components/bank/RiskLevelView'
import LendingOperation from '../components/bank/LendingOperation'
import RiskDashboard from '../components/bank/RiskDashboard'

const { Step } = Steps

const Bank = () => {
  // 操作进度状态管理
  const [currentStep, setCurrentStep] = useState(0)
  const [progressStatus, setProgressStatus] = useState('')
  const [progressMessage, setProgressMessage] = useState('')
  
  // 操作流程步骤
  const workflowSteps = [
    { title: '数据核验', description: '核验企业提交的数据真实性' },
    { title: '风险评估', description: '评估企业风险等级' },
    { title: '放款操作', description: '执行放款操作' }
  ]
  
  // 模拟操作进度更新
  useEffect(() => {
    // 这里可以根据实际业务逻辑更新进度
    const timer = setTimeout(() => {
      // 模拟核心企业确权待处理状态
      setProgressStatus('processing')
      setProgressMessage('核心企业确权待处理...')
    }, 3000)
    
    return () => clearTimeout(timer)
  }, [])
  
  // 更新当前步骤
  const updateCurrentStep = (step) => {
    setCurrentStep(step)
  }
  
  // 关闭进度提示
  const closeProgress = () => {
    setProgressStatus('')
    setProgressMessage('')
  }
  
  return (
    <div className="bank-page">
      <h1>银行端管理平台</h1>
      
      {/* 操作流程步骤指示器 */}
      <Card className="workflow-steps-card">
        <Steps current={currentStep} status="process" items={workflowSteps} />
      </Card>
      
      {/* 风控数据看板 */}
      <RiskDashboard />
      
      {/* 单页工作台内容 */}
      <div className="single-page-workbench">
        <Row gutter={[16, 16]}>
          {/* 左侧：数据核验 + 风险等级查看 */}
          <Col xs={24} lg={12}>
            {/* 数据核验模块 */}
            <Card 
              title="1. 数据核验" 
              className="workbench-card"
              extra={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            >
              <DataVerification onVerifyComplete={() => updateCurrentStep(1)} />
            </Card>
            
            {/* 风险等级查看模块 */}
            <Card 
              title="2. 风险评估" 
              className="workbench-card"
              extra={<CheckCircleOutlined style={{ color: currentStep >= 1 ? '#52c41a' : '#d9d9d9' }} />}
            >
              <RiskLevelView onEvaluateComplete={() => updateCurrentStep(2)} />
            </Card>
          </Col>
          
          {/* 右侧：放款操作 */}
          <Col xs={24} lg={12}>
            <Card 
              title="3. 放款操作" 
              className="workbench-card full-height"
              extra={<CheckCircleOutlined style={{ color: currentStep >= 2 ? '#52c41a' : '#d9d9d9' }} />}
            >
              <LendingOperation />
            </Card>
          </Col>
        </Row>
      </div>
      
      {/* 操作进度悬浮提示 */}
      {progressStatus && (
        <FloatButton
          icon={
            progressStatus === 'processing' ? <SyncOutlined spin /> : <CheckCircleOutlined />
          }
          type="primary"
          description={
            <div className="progress-tooltip">
              <div className="progress-title">操作进度</div>
              <div className="progress-message">{progressMessage}</div>
              <Progress 
                percent={currentStep / (workflowSteps.length - 1) * 100} 
                status={progressStatus} 
                strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
              />
            </div>
          }
          onClick={closeProgress}
          style={{ right: 24, bottom: 24 }}
        />
      )}
      
      {/* 全局样式 */}
      <style jsx>{`
        .bank-page {
          padding: 24px;
        }
        
        .workflow-steps-card {
          margin-bottom: 24px;
          border-radius: 8px;
        }
        
        .dashboard-card {
          margin-bottom: 24px;
          border-radius: 8px;
        }
        
        .single-page-workbench {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .workbench-card {
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
        }
        
        .full-height {
          height: 100%;
          min-height: 500px;
        }
        
        .progress-tooltip {
          width: 240px;
          padding: 12px;
        }
        
        .progress-title {
          font-weight: bold;
          margin-bottom: 8px;
        }
        
        .progress-message {
          margin-bottom: 12px;
          color: #666;
        }
        
        /* 移动端适配 */
        @media (max-width: 768px) {
          .bank-page {
            padding: 12px;
          }
          
          .workbench-card {
            margin-bottom: 16px;
          }
        }
      `}</style>
    </div>
  )
}

export default Bank