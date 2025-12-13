import React, { useEffect, useRef, useState } from 'react'
import { Card, Row, Col, Select, DatePicker, Button, Space, Spin } from 'antd'
import { BarChartOutlined, PieChartOutlined, LineChartOutlined, ReloadOutlined } from '@ant-design/icons'
import * as echarts from 'echarts'
import moment from 'moment'

const { Option } = Select
const { RangePicker } = DatePicker

const Dashboard = ({ title = "数据看板", type = "risk" }) => {
  // 图表容器引用
  const barChartRef = useRef(null)
  const pieChartRef = useRef(null)
  const lineChartRef = useRef(null)
  
  // 图表实例
  const [barChart, setBarChart] = useState(null)
  const [pieChart, setPieChart] = useState(null)
  const [lineChart, setLineChart] = useState(null)
  
  // 加载状态
  const [loading, setLoading] = useState(false)
  
  // 筛选条件
  const [filter, setFilter] = useState({
    dateRange: [moment().subtract(30, 'days'), moment()],
    category: 'all',
    period: 'month'
  })

  // 风险数据看板的模拟数据
  const getRiskData = () => ({
    barData: {
      categories: ['企业A', '企业B', '企业C', '企业D', '企业E', '企业F'],
      series: [
        { name: '风险评分', data: [85, 72, 68, 90, 75, 82] },
        { name: '信用评级', data: [4.2, 3.8, 3.5, 4.5, 4.0, 4.1] }
      ]
    },
    pieData: [
      { name: '低风险', value: 45, color: '#52c41a' },
      { name: '中风险', value: 30, color: '#faad14' },
      { name: '高风险', value: 20, color: '#ff4d4f' },
      { name: '极高风险', value: 5, color: '#d9d9d9' }
    ],
    lineData: {
      categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
      series: [
        { name: '融资申请数', data: [120, 150, 180, 200, 240, 280] },
        { name: '通过率(%)', data: [75, 80, 78, 85, 82, 88] }
      ]
    }
  })

  // 案例数据看板的模拟数据
  const getCaseData = () => ({
    barData: {
      categories: ['制造业', '科技业', '服务业', '零售业', '建筑业', '金融业'],
      series: [
        { name: '成功案例', data: [45, 38, 32, 28, 25, 15] },
        { name: '融资总额(万元)', data: [1200, 980, 750, 600, 550, 420] }
      ]
    },
    pieData: [
      { name: '原材料采购', value: 35, color: '#1890ff' },
      { name: '设备升级', value: 25, color: '#52c41a' },
      { name: '运营资金', value: 20, color: '#faad14' },
      { name: '产品研发', value: 15, color: '#722ed1' },
      { name: '市场扩张', value: 5, color: '#eb2f96' }
    ],
    lineData: {
      categories: ['Q1', 'Q2', 'Q3', 'Q4'],
      series: [
        { name: '融资案例数', data: [65, 78, 92, 110] },
        { name: '平均融资周期(天)', data: [18, 16, 14, 12] }
      ]
    }
  })

  // 初始化图表
  useEffect(() => {
    if (!loading) {
      // 初始化柱状图
      if (barChartRef.current) {
        const chart = echarts.init(barChartRef.current)
        setBarChart(chart)
      }
      
      // 初始化饼图
      if (pieChartRef.current) {
        const chart = echarts.init(pieChartRef.current)
        setPieChart(chart)
      }
      
      // 初始化折线图
      if (lineChartRef.current) {
        const chart = echarts.init(lineChartRef.current)
        setLineChart(chart)
      }
      
      // 设置数据
      updateChartsData()
      
      // 窗口大小变化时重新绘制图表
      const handleResize = () => {
        barChart?.resize()
        pieChart?.resize()
        lineChart?.resize()
      }
      
      window.addEventListener('resize', handleResize)
      
      return () => {
        window.removeEventListener('resize', handleResize)
        // 销毁图表实例
        barChart?.dispose()
        pieChart?.dispose()
        lineChart?.dispose()
      }
    }
  }, [loading, barChart, pieChart, lineChart])

  // 更新图表数据
  const updateChartsData = () => {
    const data = type === 'risk' ? getRiskData() : getCaseData()
    
    // 更新柱状图
    if (barChart) {
      const barOption = {
        title: {
          text: type === 'risk' ? '企业风险评分分布' : '行业融资案例分布',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        legend: {
          data: data.barData.series.map(item => item.name),
          bottom: 0
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: data.barData.categories
        },
        yAxis: {
          type: 'value'
        },
        series: data.barData.series.map(item => ({
          name: item.name,
          type: 'bar',
          data: item.data,
          itemStyle: {
            borderRadius: [5, 5, 0, 0]
          }
        }))
      }
      barChart.setOption(barOption)
    }
    
    // 更新饼图
    if (pieChart) {
      const pieOption = {
        title: {
          text: type === 'risk' ? '风险等级分布' : '融资用途分布',
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: data.pieData.map(item => item.name)
        },
        series: [
          {
            name: '数据',
            type: 'pie',
            radius: '50%',
            data: data.pieData,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }
      pieChart.setOption(pieOption)
    }
    
    // 更新折线图
    if (lineChart) {
      const lineOption = {
        title: {
          text: type === 'risk' ? '融资趋势分析' : '季度融资趋势',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: data.lineData.series.map(item => item.name),
          bottom: 0
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: data.lineData.categories
        },
        yAxis: {
          type: 'value'
        },
        series: data.lineData.series.map(item => ({
          name: item.name,
          type: 'line',
          stack: 'Total',
          data: item.data,
          areaStyle: {}
        }))
      }
      lineChart.setOption(lineOption)
    }
  }

  // 刷新数据
  const refreshData = () => {
    setLoading(true)
    setTimeout(() => {
      updateChartsData()
      setLoading(false)
    }, 1000)
  }

  // 处理筛选条件变化
  const handleFilterChange = (key, value) => {
    const newFilter = { ...filter, [key]: value }
    setFilter(newFilter)
    refreshData()
  }

  return (
    <div className="dashboard">
      <Card
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{title}</span>
            <Button
              type="text"
              icon={<ReloadOutlined />}
              onClick={refreshData}
              loading={loading}
            >
              刷新
            </Button>
          </div>
        }
        extra={
          <Space>
            <RangePicker
              value={filter.dateRange}
              onChange={(dates) => handleFilterChange('dateRange', dates)}
              format="YYYY-MM-DD"
            />
            <Select
              value={filter.category}
              onChange={(value) => handleFilterChange('category', value)}
              style={{ width: 120 }}
            >
              <Option value="all">全部分类</Option>
              <Option value="high">高风险</Option>
              <Option value="medium">中风险</Option>
              <Option value="low">低风险</Option>
            </Select>
          </Space>
        }
        className="dashboard-card"
      >
        <Spin spinning={loading}>
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card
                title={<><BarChartOutlined /> 柱状图</>}
                size="small"
                hoverable
              >
                <div ref={barChartRef} style={{ width: '100%', height: 300 }} />
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                title={<><PieChartOutlined /> 饼图</>}
                size="small"
                hoverable
              >
                <div ref={pieChartRef} style={{ width: '100%', height: 300 }} />
              </Card>
            </Col>
            <Col xs={24}>
              <Card
                title={<><LineChartOutlined /> 趋势图</>}
                size="small"
                hoverable
              >
                <div ref={lineChartRef} style={{ width: '100%', height: 300 }} />
              </Card>
            </Col>
          </Row>
        </Spin>
      </Card>
    </div>
  )
}

export default Dashboard