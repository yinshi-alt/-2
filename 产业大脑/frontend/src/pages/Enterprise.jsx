import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Progress, Steps, FloatButton } from 'antd'
import { CheckCircleOutlined, ClockCircleOutlined, SyncOutlined } from '@ant-design/icons'
import DataUpload from '../components/enterprise/DataUpload'
import FinancingApplication from '../components/enterprise/FinancingApplication'
import ProgressQuery from '../components/enterprise/ProgressQuery'

const { Step } = Steps

const Enterprise = () => {
  // 操作进度状态管理
  const [currentStep, setCurrentStep] = useState(0)
  const [progressStatus, setProgressStatus] = useState('')
  const [progressMessage, setProgressMessage] = useState('')
  
  // 操作流程步骤
  const workflowSteps = [
    { title: '数据上传', description: '上传企业相关数据凭证' },
    { title: '融资申请', description: '提交融资申请' },
    { title: '进度查询', description: '查询融资审批进度' }
  ]
  
  // 模拟操作进度更新
  useEffect(() => {
    // 这里可以根据实际业务逻辑更新进度
    const timer = setTimeout(() => {
      // 模拟链上存证中状态
      setProgressStatus('processing')
      setProgressMessage('链上存证中...')
    }, 2000)
    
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
    <div className="enterprise-page">
      <h1>企业端管理平台</h1>
      
      {/* 操作流程步骤指示器 */}
      <Card className="workflow-steps-card">
        <Steps current={currentStep} status="process" items={workflowSteps} />
      </Card>
      
      {/* 单页工作台内容 */}
      <div className="single-page-workbench">
        <Row gutter={[16, 16]}>
          {/* 左侧：数据上传 + 融资申请 */}
          <Col xs={24} lg={12}>
            {/* 数据上传模块 */}
            <Card 
              title="1. 数据上传" 
              className="workbench-card"
              extra={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            >
              <DataUpload onUploadComplete={() => updateCurrentStep(1)} />
            </Card>
            
            {/* 融资申请模块 */}
            <Card 
              title="2. 融资申请" 
              className="workbench-card"
              extra={<CheckCircleOutlined style={{ color: currentStep >= 1 ? '#52c41a' : '#d9d9d9' }} />}
            >
              <FinancingApplication onApplyComplete={() => updateCurrentStep(2)} />
            </Card>
          </Col>
          
          {/* 右侧：进度查询 */}
          <Col xs={24} lg={12}>
            <Card 
              title="3. 融资进度查询" 
              className="workbench-card full-height"
              extra={<CheckCircleOutlined style={{ color: currentStep >= 2 ? '#52c41a' : '#d9d9d9' }} />}
            >
              <ProgressQuery />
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
        .enterprise-page {
          padding: 24px;
        }
        
        .workflow-steps-card {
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
          .enterprise-page {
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

export default Enterprise