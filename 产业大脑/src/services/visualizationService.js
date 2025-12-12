const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

/**
 * 可视化服务类
 * 负责生成各种大屏所需的数据，包括实时数据、历史趋势数据、统计数据等
 */
class VisualizationService {
  constructor() {
    // 存储实时数据缓存
    this.realTimeDataCache = new Map();
    
    // 存储历史数据
    this.historyData = new Map();
    
    // 存储统计数据
    this.statisticsData = new Map();
  }

  /**
   * 获取实时数据
   * @param {string} dashboardId - 大屏ID
   * @returns {Promise<Object>} 实时数据
   */
  async getRealTimeData(dashboardId) {
    try {
      // 检查缓存中是否有实时数据
      if (this.realTimeDataCache.has(dashboardId)) {
        return this.realTimeDataCache.get(dashboardId);
      }

      // 生成实时数据
      const realTimeData = this.generateRealTimeData(dashboardId);

      // 缓存实时数据
      this.realTimeDataCache.set(dashboardId, realTimeData);

      console.log(`获取大屏 ${dashboardId} 实时数据成功`);

      return realTimeData;
    } catch (error) {
      console.error('获取实时数据失败:', error);
      throw new Error(`获取实时数据失败: ${error.message}`);
    }
  }

  /**
   * 生成实时数据
   * @param {string} dashboardId - 大屏ID
   * @returns {Object} 实时数据
   */
  generateRealTimeData(dashboardId) {
    // 根据大屏ID生成不同类型的实时数据
    switch (dashboardId) {
      case 'production-monitoring':
        return this.generateProductionMonitoringData();
      case 'equipment-monitoring':
        return this.generateEquipmentMonitoringData();
      case 'energy-monitoring':
        return this.generateEnergyMonitoringData();
      case 'supply-chain-monitoring':
        return this.generateSupplyChainMonitoringData();
      default:
        return this.generateDefaultData();
    }
  }

  /**
   * 生成生产监控大屏数据
   * @returns {Object} 生产监控数据
   */
  generateProductionMonitoringData() {
    return {
      timestamp: new Date().toISOString(),
      totalProduction: Math.floor(Math.random() * 10000) + 5000,
      productionRate: Math.floor(Math.random() * 100) + 80,
      yieldRate: (Math.random() * 10 + 90).toFixed(2),
      equipmentEfficiency: (Math.random() * 15 + 85).toFixed(2),
      productionLineStatus: [
        { lineId: 'line-1', status: 'running', productionCount: Math.floor(Math.random() * 1000) + 500 },
        { lineId: 'line-2', status: 'running', productionCount: Math.floor(Math.random() * 1000) + 500 },
        { lineId: 'line-3', status: 'maintenance', productionCount: 0 },
        { lineId: 'line-4', status: 'running', productionCount: Math.floor(Math.random() * 1000) + 500 },
        { lineId: 'line-5', status: 'running', productionCount: Math.floor(Math.random() * 1000) + 500 }
      ],
      realTimeTrend: this.generateTrendData(60, 500, 1500)
    };
  }

  /**
   * 生成设备监控大屏数据
   * @returns {Object} 设备监控数据
   */
  generateEquipmentMonitoringData() {
    return {
      timestamp: new Date().toISOString(),
      totalEquipment: 120,
      runningEquipment: Math.floor(Math.random() * 20) + 100,
      idleEquipment: Math.floor(Math.random() * 10) + 5,
      maintenanceEquipment: Math.floor(Math.random() * 5) + 1,
      faultEquipment: Math.floor(Math.random() * 3),
      equipmentHealthScore: (Math.random() * 10 + 85).toFixed(2),
      faultRate: (Math.random() * 2).toFixed(2),
      equipmentStatusDistribution: [
        { status: 'running', count: Math.floor(Math.random() * 20) + 100, color: '#52c41a' },
        { status: 'idle', count: Math.floor(Math.random() * 10) + 5, color: '#faad14' },
        { status: 'maintenance', count: Math.floor(Math.random() * 5) + 1, color: '#1890ff' },
        { status: 'fault', count: Math.floor(Math.random() * 3), color: '#f5222d' }
      ],
      realTimeAlerts: this.generateRealTimeAlerts()
    };
  }

  /**
   * 生成能耗监控大屏数据
   * @returns {Object} 能耗监控数据
   */
  generateEnergyMonitoringData() {
    return {
      timestamp: new Date().toISOString(),
      totalEnergyConsumption: (Math.random() * 1000 + 5000).toFixed(2),
      energyCost: (Math.random() * 1000 + 5000).toFixed(2),
      energyEfficiency: (Math.random() * 15 + 85).toFixed(2),
      carbonEmission: (Math.random() * 500 + 2000).toFixed(2),
      energyConsumptionByType: [
        { type: 'electricity', value: (Math.random() * 5000 + 10000).toFixed(2), color: '#1890ff' },
        { type: 'water', value: (Math.random() * 1000 + 2000).toFixed(2), color: '#52c41a' },
        { type: 'gas', value: (Math.random() * 500 + 1000).toFixed(2), color: '#faad14' },
        { type: 'steam', value: (Math.random() * 300 + 500).toFixed(2), color: '#f5222d' }
      ],
      realTimeEnergyTrend: this.generateTrendData(60, 50, 200)
    };
  }

  /**
   * 生成供应链监控大屏数据
   * @returns {Object} 供应链监控数据
   */
  generateSupplyChainMonitoringData() {
    return {
      timestamp: new Date().toISOString(),
      totalOrders: Math.floor(Math.random() * 500) + 1000,
      pendingOrders: Math.floor(Math.random() * 100) + 200,
      completedOrders: Math.floor(Math.random() * 500) + 800,
      deliveryOnTimeRate: (Math.random() * 10 + 90).toFixed(2),
      inventoryLevel: (Math.random() * 30 + 70).toFixed(2),
      supplierPerformance: [
        { supplierId: 'supplier-1', name: '供应商A', performance: (Math.random() * 10 + 90).toFixed(2), status: 'excellent' },
        { supplierId: 'supplier-2', name: '供应商B', performance: (Math.random() * 15 + 80).toFixed(2), status: 'good' },
        { supplierId: 'supplier-3', name: '供应商C', performance: (Math.random() * 20 + 70).toFixed(2), status: 'normal' },
        { supplierId: 'supplier-4', name: '供应商D', performance: (Math.random() * 15 + 80).toFixed(2), status: 'good' },
        { supplierId: 'supplier-5', name: '供应商E', performance: (Math.random() * 10 + 90).toFixed(2), status: 'excellent' }
      ],
      orderTrend: this.generateTrendData(30, 20, 100)
    };
  }

  /**
   * 生成默认大屏数据
   * @returns {Object} 默认数据
   */
  generateDefaultData() {
    return {
      timestamp: new Date().toISOString(),
      title: '默认大屏',
      message: '请指定有效的大屏ID',
      data: {
        key: 'value',
        realTimeData: {},
        statistics: {}
      }
    };
  }

  /**
   * 生成趋势数据
   * @param {number} points - 数据点数量
   * @param {number} min - 最小值
   * @param {number} max - 最大值
   * @returns {Array} 趋势数据数组
   */
  generateTrendData(points, min, max) {
    const data = [];
    const now = Date.now();
    const interval = 60000; // 1分钟

    for (let i = points - 1; i >= 0; i--) {
      data.push({
        timestamp: new Date(now - i * interval).toISOString(),
        value: (Math.random() * (max - min) + min).toFixed(2)
      });
    }

    return data;
  }

  /**
   * 生成实时告警数据
   * @returns {Array} 告警数据数组
   */
  generateRealTimeAlerts() {
    const alerts = [];
    const alertTypes = ['fault', 'warning', 'info'];
    const equipmentTypes = ['PLC', 'Motor', 'Sensor', 'Valve', 'Pump'];
    const locations = ['Line-1', 'Line-2', 'Line-3', 'Line-4', 'Line-5'];

    // 生成0-5条随机告警
    const alertCount = Math.floor(Math.random() * 6);

    for (let i = 0; i < alertCount; i++) {
      const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      const equipmentType = equipmentTypes[Math.floor(Math.random() * equipmentTypes.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const severity = alertType === 'fault' ? 'high' : alertType === 'warning' ? 'medium' : 'low';

      alerts.push({
        alertId: `alert-${Date.now()}-${i}`,
        equipmentId: `${equipmentType.toLowerCase()}-${Math.floor(Math.random() * 100)}`,
        equipmentType,
        location,
        type: alertType,
        severity,
        message: `${equipmentType} ${location} ${alertType === 'fault' ? '故障' : alertType === 'warning' ? '警告' : '信息'}`,
        timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString() // 过去1小时内的随机时间
      });
    }

    return alerts;
  }

  /**
   * 获取历史趋势数据
   * @param {string} dashboardId - 大屏ID
   * @param {string} metric - 指标名称
   * @param {string} startTime - 开始时间
   * @param {string} endTime - 结束时间
   * @param {string} interval - 时间间隔
   * @returns {Promise<Object>} 历史趋势数据
   */
  async getHistoryTrendData(dashboardId, metric, startTime, endTime, interval = 'hour') {
    try {
      // 生成历史趋势数据
      const historyData = this.generateHistoryTrendData(metric, startTime, endTime, interval);

      console.log(`获取大屏 ${dashboardId} 历史趋势数据成功，指标: ${metric}`);

      return {
        success: true,
        message: `获取历史趋势数据成功，指标: ${metric}`,
        dashboardId,
        metric,
        startTime,
        endTime,
        interval,
        data: historyData
      };
    } catch (error) {
      console.error('获取历史趋势数据失败:', error);
      throw new Error(`获取历史趋势数据失败: ${error.message}`);
    }
  }

  /**
   * 生成历史趋势数据
   * @param {string} metric - 指标名称
   * @param {string} startTime - 开始时间
   * @param {string} endTime - 结束时间
   * @param {string} interval - 时间间隔
   * @returns {Array} 历史趋势数据数组
   */
  generateHistoryTrendData(metric, startTime, endTime, interval) {
    const data = [];
    const start = new Date(startTime);
    const end = new Date(endTime);
    let current = start;

    // 根据时间间隔计算步长
    let step = 3600000; // 默认1小时
    switch (interval) {
      case 'minute':
        step = 60000;
        break;
      case 'hour':
        step = 3600000;
        break;
      case 'day':
        step = 86400000;
        break;
      case 'week':
        step = 604800000;
        break;
      case 'month':
        step = 2592000000;
        break;
    }

    // 生成数据点
    while (current <= end) {
      data.push({
        timestamp: current.toISOString(),
        value: (Math.random() * 100 + 50).toFixed(2)
      });
      current = new Date(current.getTime() + step);
    }

    return data;
  }

  /**
   * 获取统计数据
   * @param {string} dashboardId - 大屏ID
   * @param {Array} metrics - 指标列表
   * @returns {Promise<Object>} 统计数据
   */
  async getStatisticsData(dashboardId, metrics) {
    try {
      // 生成统计数据
      const statisticsData = this.generateStatisticsData(dashboardId, metrics);

      // 缓存统计数据
      this.statisticsData.set(dashboardId, statisticsData);

      console.log(`获取大屏 ${dashboardId} 统计数据成功，指标: ${metrics.join(', ')}`);

      return {
        success: true,
        message: `获取统计数据成功，指标: ${metrics.join(', ')}`,
        dashboardId,
        metrics,
        data: statisticsData
      };
    } catch (error) {
      console.error('获取统计数据失败:', error);
      throw new Error(`获取统计数据失败: ${error.message}`);
    }
  }

  /**
   * 生成统计数据
   * @param {string} dashboardId - 大屏ID
   * @param {Array} metrics - 指标列表
   * @returns {Object} 统计数据
   */
  generateStatisticsData(dashboardId, metrics) {
    const statistics = {};

    // 根据指标列表生成统计数据
    metrics.forEach(metric => {
      switch (metric) {
        case 'totalProduction':
          statistics[metric] = Math.floor(Math.random() * 100000 + 50000);
          break;
        case 'totalEquipment':
          statistics[metric] = Math.floor(Math.random() * 100 + 100);
          break;
        case 'totalEnergyConsumption':
          statistics[metric] = (Math.random() * 50000 + 100000).toFixed(2);
          break;
        case 'totalOrders':
          statistics[metric] = Math.floor(Math.random() * 10000 + 5000);
          break;
        case 'yieldRate':
          statistics[metric] = (Math.random() * 5 + 95).toFixed(2);
          break;
        case 'equipmentEfficiency':
          statistics[metric] = (Math.random() * 10 + 85).toFixed(2);
          break;
        case 'energyEfficiency':
          statistics[metric] = (Math.random() * 15 + 80).toFixed(2);
          break;
        case 'deliveryOnTimeRate':
          statistics[metric] = (Math.random() * 5 + 95).toFixed(2);
          break;
        default:
          statistics[metric] = (Math.random() * 100).toFixed(2);
      }
    });

    return statistics;
  }

  /**
   * 刷新实时数据
   * @param {string} dashboardId - 大屏ID
   * @returns {Promise<Object>} 刷新结果
   */
  async refreshRealTimeData(dashboardId) {
    try {
      // 生成新的实时数据
      const newData = this.generateRealTimeData(dashboardId);

      // 更新缓存
      this.realTimeDataCache.set(dashboardId, newData);

      console.log(`刷新大屏 ${dashboardId} 实时数据成功`);

      return {
        success: true,
        message: `刷新实时数据成功`,
        dashboardId,
        timestamp: new Date().toISOString(),
        data: newData
      };
    } catch (error) {
      console.error('刷新实时数据失败:', error);
      throw new Error(`刷新实时数据失败: ${error.message}`);
    }
  }

  /**
   * 获取大屏配置
   * @param {string} dashboardId - 大屏ID
   * @returns {Promise<Object>} 大屏配置
   */
  async getDashboardConfig(dashboardId) {
    try {
      // 生成大屏配置
      const config = this.generateDashboardConfig(dashboardId);

      console.log(`获取大屏 ${dashboardId} 配置成功`);

      return {
        success: true,
        message: `获取大屏配置成功`,
        dashboardId,
        config
      };
    } catch (error) {
      console.error('获取大屏配置失败:', error);
      throw new Error(`获取大屏配置失败: ${error.message}`);
    }
  }

  /**
   * 生成大屏配置
   * @param {string} dashboardId - 大屏ID
   * @returns {Object} 大屏配置
   */
  generateDashboardConfig(dashboardId) {
    // 根据大屏ID生成不同的配置
    switch (dashboardId) {
      case 'production-monitoring':
        return {
          title: '生产监控大屏',
          layout: 'grid',
          widgets: [
            { id: 'total-production', type: 'number', title: '总产量', position: { x: 0, y: 0, width: 2, height: 1 } },
            { id: 'production-rate', type: 'number', title: '生产速率', position: { x: 2, y: 0, width: 2, height: 1 } },
            { id: 'yield-rate', type: 'gauge', title: '良率', position: { x: 4, y: 0, width: 2, height: 1 } },
            { id: 'equipment-efficiency', type: 'gauge', title: '设备效率', position: { x: 6, y: 0, width: 2, height: 1 } },
            { id: 'production-line-status', type: 'table', title: '生产线状态', position: { x: 0, y: 1, width: 4, height: 2 } },
            { id: 'real-time-trend', type: 'line-chart', title: '实时趋势', position: { x: 4, y: 1, width: 4, height: 2 } }
          ]
        };
      case 'equipment-monitoring':
        return {
          title: '设备监控大屏',
          layout: 'grid',
          widgets: [
            { id: 'equipment-status-distribution', type: 'pie-chart', title: '设备状态分布', position: { x: 0, y: 0, width: 4, height: 2 } },
            { id: 'equipment-health-score', type: 'number', title: '设备健康评分', position: { x: 4, y: 0, width: 2, height: 1 } },
            { id: 'fault-rate', type: 'number', title: '故障率', position: { x: 6, y: 0, width: 2, height: 1 } },
            { id: 'real-time-alerts', type: 'table', title: '实时告警', position: { x: 4, y: 1, width: 4, height: 2 } }
          ]
        };
      case 'energy-monitoring':
        return {
          title: '能耗监控大屏',
          layout: 'grid',
          widgets: [
            { id: 'total-energy-consumption', type: 'number', title: '总能耗', position: { x: 0, y: 0, width: 2, height: 1 } },
            { id: 'energy-cost', type: 'number', title: '能耗成本', position: { x: 2, y: 0, width: 2, height: 1 } },
            { id: 'energy-efficiency', type: 'gauge', title: '能源效率', position: { x: 4, y: 0, width: 2, height: 1 } },
            { id: 'carbon-emission', type: 'number', title: '碳排放', position: { x: 6, y: 0, width: 2, height: 1 } },
            { id: 'energy-consumption-by-type', type: 'bar-chart', title: '能耗类型分布', position: { x: 0, y: 1, width: 4, height: 2 } },
            { id: 'real-time-energy-trend', type: 'line-chart', title: '实时能耗趋势', position: { x: 4, y: 1, width: 4, height: 2 } }
          ]
        };
      case 'supply-chain-monitoring':
        return {
          title: '供应链监控大屏',
          layout: 'grid',
          widgets: [
            { id: 'total-orders', type: 'number', title: '总订单数', position: { x: 0, y: 0, width: 2, height: 1 } },
            { id: 'pending-orders', type: 'number', title: '待处理订单', position: { x: 2, y: 0, width: 2, height: 1 } },
            { id: 'completed-orders', type: 'number', title: '已完成订单', position: { x: 4, y: 0, width: 2, height: 1 } },
            { id: 'delivery-on-time-rate', type: 'gauge', title: '准时交付率', position: { x: 6, y: 0, width: 2, height: 1 } },
            { id: 'supplier-performance', type: 'table', title: '供应商绩效', position: { x: 0, y: 1, width: 4, height: 2 } },
            { id: 'order-trend', type: 'line-chart', title: '订单趋势', position: { x: 4, y: 1, width: 4, height: 2 } }
          ]
        };
      default:
        return {
          title: '默认大屏配置',
          layout: 'grid',
          widgets: []
        };
    }
  }
}

module.exports = VisualizationService;
