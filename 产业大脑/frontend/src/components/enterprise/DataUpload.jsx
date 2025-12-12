import React, { useState } from 'react'
import { Card, Upload, Button, Tabs, message, Progress } from 'antd'
import { UploadOutlined, FileTextOutlined, DatabaseOutlined, BarChartOutlined } from '@ant-design/icons'

const { TabPane } = Tabs

const DataUpload = ({ onUploadComplete }) => {
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploading, setUploading] = useState(false)

  const handleUpload = (file) => {
    setUploading(true)
    // 模拟上传进度
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        const newProgress = prev + 10
        if (newProgress >= 100) {
          clearInterval(progressInterval)
          setUploading(false)
          message.success(`${file.name} 上传成功`)
          // 上传完成后调用回调函数
          if (onUploadComplete) {
            onUploadComplete()
          }
          return 100
        }
        return newProgress
      })
    }, 500)

    return false // 阻止自动上传
  }

  const uploadProps = {
    beforeUpload: handleUpload,
    multiple: true,
    showUploadList: true,
  }

  return (
    <div className="data-upload">
      <Card title="核心数据上传" className="main-card">
        <Tabs defaultActiveKey="1" size="middle">
          <TabPane tab={<><DatabaseOutlined /> 交易数据</>} key="1">
            <div className="upload-section">
              <p>支持上传Excel、CSV格式的交易数据文件，系统将自动关联链上存证</p>
              <Upload {...uploadProps} accept=".xlsx,.csv">
                <Button icon={<UploadOutlined />} disabled={uploading}>
                  {uploading ? '上传中...' : '选择文件上传'}
                </Button>
              </Upload>
              {uploading && (
                <div className="progress-section">
                  <Progress percent={uploadProgress} status="active" />
                  <p>正在上传并验证数据...</p>
                </div>
              )}
            </div>
          </TabPane>
          <TabPane tab={<><FileTextOutlined /> 合同文件</>} key="2">
            <div className="upload-section">
              <p>支持上传PDF格式的合同文件，系统将自动提取关键信息并生成存证</p>
              <Upload {...uploadProps} accept=".pdf">
                <Button icon={<UploadOutlined />} disabled={uploading}>
                  {uploading ? '上传中...' : '选择文件上传'}
                </Button>
              </Upload>
              {uploading && (
                <div className="progress-section">
                  <Progress percent={uploadProgress} status="active" />
                  <p>正在上传并提取合同信息...</p>
                </div>
              )}
            </div>
          </TabPane>
          <TabPane tab={<><BarChartOutlined /> 财务报表</>} key="3">
            <div className="upload-section">
              <p>支持上传Excel格式的财务报表，系统将自动分析财务状况</p>
              <Upload {...uploadProps} accept=".xlsx">
                <Button icon={<UploadOutlined />} disabled={uploading}>
                  {uploading ? '上传中...' : '选择文件上传'}
                </Button>
              </Upload>
              {uploading && (
                <div className="progress-section">
                  <Progress percent={uploadProgress} status="active" />
                  <p>正在上传并分析财务数据...</p>
                </div>
              )}
            </div>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  )
}

export default DataUpload