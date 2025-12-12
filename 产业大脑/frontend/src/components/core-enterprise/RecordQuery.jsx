import React, { useState } from 'react'
import { Card, Table, Input, Button, Select, DatePicker, Tag, Space } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import moment from 'moment'

const { Option } = Select

const RecordQuery = () => {
  const [searchText, setSearchText] = useState('')
  const [recordType, setRecordType] = useState('')
  const [dateRange, setDateRange] = useState([])

  // 模拟确权记录数据
  const mockRecords = [
    {
      id: 'REC-2024001',
      enterpriseName: '示例企业有限公司',
      recordType: '交易确权',
      amount: '2,000,000元',
      status: '已确权',
      date: '2024-01-15',
      contractHash: '0x1234567890abcdef...'
    },
    {
      id: 'REC-2024002',
      enterpriseName: '创新科技有限公司',
      recordType: '发票确权',
      amount: '1,500,000元',
      status: '已确权',
      date: '2024-01-10',
      contractHash: '0xabcdef1234567890...'
    },
    {
      id: 'REC-2024003',
      enterpriseName: '未来制造有限公司',
      recordType: '合同确权',
      amount: '800,000元',
      status: '待确权',
      date: '2024-01-05',
      contractHash: '0x9876543210fedcba...'
    }
  ]

  const columns = [
    {
      title: '记录编号',
      dataIndex: 'id',
      key: 'id',
      width: 150
    },
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      key: 'enterpriseName',
      width: 200
    },
    {
      title: '确权类型',
      dataIndex: 'recordType',
      key: 'recordType',
      width: 120
    },
    {
      title: '确权金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 150
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: status => {
        let color = ''
        switch (status) {
          case '已确权':
            color = 'green'
            break
          case '待确权':
            color = 'orange'
            break
          default:
            color = 'default'
        }
        return <Tag color={color}>{status}</Tag>
      }
    },
    {
      title: '确权日期',
      dataIndex: 'date',
      key: 'date',
      width: 120
    },
    {
      title: '合约哈希',
      dataIndex: 'contractHash',
      key: 'contractHash',
      width: 250
    }
  ]

  const handleSearch = () => {
    // 实际项目中，这里会调用API进行搜索
    console.log('搜索条件:', searchText, recordType, dateRange)
  }

  return (
    <div className="record-query">
      <Card title="确权记录查询" className="main-card">
        <div className="search-section">
          <Space size="middle" wrap>
            <Input
              placeholder="请输入记录编号或企业名称"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              style={{ width: 300 }}
            />
            <Select
              placeholder="请选择确权类型"
              value={recordType}
              onChange={setRecordType}
              style={{ width: 150 }}
            >
              <Option value="">全部</Option>
              <Option value="交易确权">交易确权</Option>
              <Option value="发票确权">发票确权</Option>
              <Option value="合同确权">合同确权</Option>
            </Select>
            <DatePicker.RangePicker
              value={dateRange.map(date => date ? moment(date) : null)}
              onChange={dates => setDateRange(dates)}
              style={{ width: 300 }}
            />
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              搜索
            </Button>
          </Space>
        </div>

        <div className="table-section">
          <Table
            columns={columns}
            dataSource={mockRecords}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            bordered
          />
        </div>
      </Card>
    </div>
  )
}

export default RecordQuery