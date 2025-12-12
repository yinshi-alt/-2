const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

/**
 * 行业模板服务类
 * 负责管理不同行业的模板，包括制造、化工、能源等行业的定制化模板
 */
class IndustryTemplateService {
  constructor() {
    // 行业模板列表
    this.industryTemplates = new Map();
    
    // 已应用的模板列表
    this.appliedTemplates = new Map();
    
    // 初始化内置行业模板
    this.initBuiltInTemplates();
  }

  /**
   * 初始化内置行业模板
   */
  initBuiltInTemplates() {
    // 制造行业模板
    this.industryTemplates.set('manufacturing', {
      id: 'manufacturing',
      name: '制造业模板',
      description: '适用于制造行业的工业大脑模板，包含生产监控、设备管理、质量控制等功能',
      industry: 'manufacturing',
      isBuiltIn: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      features: [
        { id: 'production-monitoring', name: '生产监控', description: '实时监控生产线上的生产情况', enabled: true },
        { id: 'equipment-management', name: '设备管理', description: '设备状态监控、故障预测、维护管理', enabled: true },
        { id: 'quality-control', name: '质量控制', description: '产品质量检测、数据分析、异常预警', enabled: true },
        { id: 'energy-management', name: '能耗管理', description: '能源消耗监控、优化建议', enabled: true },
        { id: 'supply-chain', name: '供应链管理', description: '供应链可视化、库存管理、需求预测', enabled: true }
      ],
      dashboards: [
        { id: 'production-dashboard', name: '生产监控大屏', enabled: true },
        { id: 'equipment-dashboard', name: '设备监控大屏', enabled: true },
        { id: 'quality-dashboard', name: '质量控制大屏', enabled: true },
        { id: 'energy-dashboard', name: '能耗监控大屏', enabled: true }
      ],
      protocols: ['opcua', 'modbus', 'mqtt'],
      dataModels: ['production', 'equipment', 'quality', 'energy', 'supply-chain']
    });

    // 化工行业模板
    this.industryTemplates.set('chemical', {
      id: 'chemical',
      name: '化工行业模板',
      description: '适用于化工行业的工业大脑模板，包含工艺监控、安全管理、环保监测等功能',
      industry: 'chemical',
      isBuiltIn: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      features: [
        { id: 'process-monitoring', name: '工艺监控', description: '化工工艺参数实时监控、异常预警', enabled: true },
        { id: 'safety-management', name: '安全管理', description: '安全隐患检测、风险评估', enabled: true },
        { id: 'environmental-monitoring', name: '环保监测', description: '环保指标监测、排放管理', enabled: true },
        { id: 'equipment-management', name: '设备管理', description: '设备状态监控、故障预测', enabled: true },
        { id: 'energy-management', name: '能耗管理', description: '能源消耗监控、优化建议', enabled: true }
      ],
      dashboards: [
        { id: 'process-dashboard', name: '工艺监控大屏', enabled: true },
        { id: 'safety-dashboard', name: '安全管理大屏', enabled: true },
        { id: 'environmental-dashboard', name: '环保监测大屏', enabled: true },
        { id: 'equipment-dashboard', name: '设备监控大屏', enabled: true }
      ],
      protocols: ['opcua', 'modbus', 'mqtt'],
      dataModels: ['process', 'safety', 'environmental', 'equipment', 'energy']
    });

    // 能源行业模板
    this.industryTemplates.set('energy', {
      id: 'energy',
      name: '能源行业模板',
      description: '适用于能源行业的工业大脑模板，包含发电监控、输配电管理、能耗分析等功能',
      industry: 'energy',
      isBuiltIn: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      features: [
        { id: 'power-generation', name: '发电监控', description: '发电设备状态监控、发电量统计', enabled: true },
        { id: 'transmission-distribution', name: '输配电管理', description: '输配电线路监控、故障定位', enabled: true },
        { id: 'energy-consumption', name: '能耗分析', description: '能源消耗统计、节能建议', enabled: true },
        { id: 'grid-stability', name: '电网稳定性', description: '电网稳定性监测、预警', enabled: true },
        { id: 'equipment-management', name: '设备管理', description: '发电设备维护、故障预测', enabled: true }
      ],
      dashboards: [
        { id: 'generation-dashboard', name: '发电监控大屏', enabled: true },
        { id: 'transmission-dashboard', name: '输配电管理大屏', enabled: true },
        { id: 'consumption-dashboard', name: '能耗分析大屏', enabled: true },
        { id: 'grid-stability-dashboard', name: '电网稳定性大屏', enabled: true }
      ],
      protocols: ['opcua', 'modbus', 'mqtt', 'dnp3'],
      dataModels: ['generation', 'transmission', 'consumption', 'grid-stability', 'equipment']
    });
  }

  /**
   * 添加行业模板
   * @param {Object} template - 模板信息
   * @returns {Promise<Object>} 添加结果
   */
  async addIndustryTemplate(template) {
    try {
      // 验证模板ID是否已存在
      if (this.industryTemplates.has(template.id)) {
        throw new Error(`行业模板 ${template.id} 已存在`);
      }

      // 创建行业模板
      const newTemplate = {
        ...template,
        isBuiltIn: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.industryTemplates.set(template.id, newTemplate);

      console.log(`行业模板 ${template.id} 添加成功`);

      return {
        success: true,
        message: `行业模板 ${template.id} 添加成功`,
        templateId: template.id,
        createdAt: newTemplate.createdAt.toISOString()
      };
    } catch (error) {
      console.error('添加行业模板失败:', error);
      throw new Error(`添加行业模板失败: ${error.message}`);
    }
  }

  /**
   * 获取行业模板列表
   * @returns {Promise<Array>} 行业模板列表
   */
  async getIndustryTemplates() {
    try {
      // 返回所有行业模板
      return Array.from(this.industryTemplates.values());
    } catch (error) {
      console.error('获取行业模板列表失败:', error);
      throw new Error(`获取行业模板列表失败: ${error.message}`);
    }
  }

  /**
   * 获取特定行业模板详情
   * @param {string} templateId - 模板ID
   * @returns {Promise<Object>} 行业模板详情
   */
  async getIndustryTemplate(templateId) {
    try {
      // 验证模板是否存在
      if (!this.industryTemplates.has(templateId)) {
        throw new Error(`行业模板 ${templateId} 不存在`);
      }

      // 返回行业模板详情
      return this.industryTemplates.get(templateId);
    } catch (error) {
      console.error('获取行业模板详情失败:', error);
      throw new Error(`获取行业模板详情失败: ${error.message}`);
    }
  }

  /**
   * 更新行业模板
   * @param {string} templateId - 模板ID
   * @param {Object} updates - 更新内容
   * @returns {Promise<Object>} 更新结果
   */
  async updateIndustryTemplate(templateId, updates) {
    try {
      // 验证模板是否存在
      if (!this.industryTemplates.has(templateId)) {
        throw new Error(`行业模板 ${templateId} 不存在`);
      }

      // 获取现有模板
      const existingTemplate = this.industryTemplates.get(templateId);

      // 内置模板不允许修改
      if (existingTemplate.isBuiltIn) {
        throw new Error('内置模板不允许修改');
      }

      // 更新模板
      const updatedTemplate = {
        ...existingTemplate,
        ...updates,
        updatedAt: new Date()
      };

      this.industryTemplates.set(templateId, updatedTemplate);

      console.log(`行业模板 ${templateId} 更新成功`);

      return {
        success: true,
        message: `行业模板 ${templateId} 更新成功`,
        templateId,
        updatedAt: updatedTemplate.updatedAt.toISOString()
      };
    } catch (error) {
      console.error('更新行业模板失败:', error);
      throw new Error(`更新行业模板失败: ${error.message}`);
    }
  }

  /**
   * 删除行业模板
   * @param {string} templateId - 模板ID
   * @returns {Promise<Object>} 删除结果
   */
  async deleteIndustryTemplate(templateId) {
    try {
      // 验证模板是否存在
      if (!this.industryTemplates.has(templateId)) {
        throw new Error(`行业模板 ${templateId} 不存在`);
      }

      // 获取现有模板
      const existingTemplate = this.industryTemplates.get(templateId);

      // 内置模板不允许删除
      if (existingTemplate.isBuiltIn) {
        throw new Error('内置模板不允许删除');
      }

      // 删除模板
      this.industryTemplates.delete(templateId);

      console.log(`行业模板 ${templateId} 删除成功`);

      return {
        success: true,
        message: `行业模板 ${templateId} 删除成功`,
        templateId
      };
    } catch (error) {
      console.error('删除行业模板失败:', error);
      throw new Error(`删除行业模板失败: ${error.message}`);
    }
  }

  /**
   * 应用行业模板到项目
   * @param {string} projectId - 项目ID
   * @param {string} templateId - 模板ID
   * @param {Object} customizations - 自定义配置
   * @returns {Promise<Object>} 应用结果
   */
  async applyTemplateToProject(projectId, templateId, customizations = {}) {
    try {
      // 验证模板是否存在
      if (!this.industryTemplates.has(templateId)) {
        throw new Error(`行业模板 ${templateId} 不存在`);
      }

      // 获取模板
      const template = this.industryTemplates.get(templateId);

      // 创建应用记录
      const appliedTemplate = {
        id: `applied-${projectId}-${templateId}`,
        projectId,
        templateId,
        templateName: template.name,
        industry: template.industry,
        customizations,
        appliedAt: new Date(),
        status: 'applied'
      };

      // 保存应用记录
      this.appliedTemplates.set(appliedTemplate.id, appliedTemplate);

      // 根据模板配置项目
      await this.configureProjectByTemplate(projectId, template, customizations);

      console.log(`行业模板 ${templateId} 已应用到项目 ${projectId}`);

      return {
        success: true,
        message: `行业模板 ${templateId} 已应用到项目 ${projectId}`,
        appliedTemplateId: appliedTemplate.id,
        appliedAt: appliedTemplate.appliedAt.toISOString()
      };
    } catch (error) {
      console.error('应用行业模板失败:', error);
      throw new Error(`应用行业模板失败: ${error.message}`);
    }
  }

  /**
   * 根据模板配置项目
   * @param {string} projectId - 项目ID
   * @param {Object} template - 模板信息
   * @param {Object} customizations - 自定义配置
   * @returns {Promise<void>}
   */
  async configureProjectByTemplate(projectId, template, customizations) {
    try {
      // 模拟根据模板配置项目的过程
      // 实际项目中，这里会根据模板配置项目的功能、大屏、数据模型等
      console.log(`根据模板 ${template.id} 配置项目 ${projectId}，自定义配置:`, customizations);
      
      // 1. 配置项目功能
      // 2. 配置数据采集协议
      // 3. 创建数据模型
      // 4. 生成大屏配置
      // 5. 配置告警规则
      
      // 模拟配置过程
      console.log(`配置项目功能: ${template.features.map(f => f.name).join(', ')}`);
      console.log(`配置数据采集协议: ${template.protocols.join(', ')}`);
      console.log(`配置数据模型: ${template.dataModels.join(', ')}`);
      console.log(`配置大屏: ${template.dashboards.map(d => d.name).join(', ')}`);
      
    } catch (error) {
      console.error('根据模板配置项目失败:', error);
      throw new Error(`根据模板配置项目失败: ${error.message}`);
    }
  }

  /**
   * 获取项目应用的模板
   * @param {string} projectId - 项目ID
   * @returns {Promise<Array>} 应用的模板列表
   */
  async getAppliedTemplatesByProject(projectId) {
    try {
      // 查找项目应用的模板
      const appliedTemplates = Array.from(this.appliedTemplates.values())
        .filter(template => template.projectId === projectId);

      return appliedTemplates;
    } catch (error) {
      console.error('获取项目应用的模板失败:', error);
      throw new Error(`获取项目应用的模板失败: ${error.message}`);
    }
  }

  /**
   * 创建自定义模板
   * @param {string} baseTemplateId - 基础模板ID
   * @param {Object} customizations - 自定义配置
   * @returns {Promise<Object>} 自定义模板
   */
  async createCustomTemplate(baseTemplateId, customizations) {
    try {
      // 验证基础模板是否存在
      if (!this.industryTemplates.has(baseTemplateId)) {
        throw new Error(`基础模板 ${baseTemplateId} 不存在`);
      }

      // 获取基础模板
      const baseTemplate = this.industryTemplates.get(baseTemplateId);

      // 创建自定义模板ID
      const customTemplateId = `${baseTemplateId}-custom-${Date.now()}`;

      // 创建自定义模板
      const customTemplate = {
        id: customTemplateId,
        name: `${baseTemplate.name} - 自定义`,
        description: `${baseTemplate.description}（自定义版本）`,
        industry: baseTemplate.industry,
        isBuiltIn: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        baseTemplateId: baseTemplateId,
        features: this.customizeFeatures(baseTemplate.features, customizations.features || []),
        dashboards: this.customizeDashboards(baseTemplate.dashboards, customizations.dashboards || []),
        protocols: customizations.protocols || baseTemplate.protocols,
        dataModels: customizations.dataModels || baseTemplate.dataModels
      };

      // 保存自定义模板
      this.industryTemplates.set(customTemplateId, customTemplate);

      console.log(`基于模板 ${baseTemplateId} 创建自定义模板 ${customTemplateId} 成功`);

      return customTemplate;
    } catch (error) {
      console.error('创建自定义模板失败:', error);
      throw new Error(`创建自定义模板失败: ${error.message}`);
    }
  }

  /**
   * 自定义功能
   * @param {Array} baseFeatures - 基础功能列表
   * @param {Array} customizations - 自定义配置
   * @returns {Array} 自定义后的功能列表
   */
  customizeFeatures(baseFeatures, customizations) {
    return baseFeatures.map(feature => {
      const customization = customizations.find(c => c.id === feature.id);
      if (customization) {
        return { ...feature, ...customization };
      }
      return feature;
    });
  }

  /**
   * 自定义大屏
   * @param {Array} baseDashboards - 基础大屏列表
   * @param {Array} customizations - 自定义配置
   * @returns {Array} 自定义后的大屏列表
   */
  customizeDashboards(baseDashboards, customizations) {
    return baseDashboards.map(dashboard => {
      const customization = customizations.find(c => c.id === dashboard.id);
      if (customization) {
        return { ...dashboard, ...customization };
      }
      return dashboard;
    });
  }

  /**
   * 获取支持的行业列表
   * @returns {Promise<Array>} 行业列表
   */
  async getSupportedIndustries() {
    try {
      // 从模板中提取不同的行业
      const industries = [...new Set(Array.from(this.industryTemplates.values()).map(template => template.industry))];
      
      return industries.map(industry => ({
        id: industry,
        name: this.getIndustryName(industry),
        templateCount: Array.from(this.industryTemplates.values()).filter(t => t.industry === industry).length
      }));
    } catch (error) {
      console.error('获取支持的行业列表失败:', error);
      throw new Error(`获取支持的行业列表失败: ${error.message}`);
    }
  }

  /**
   * 获取行业名称
   * @param {string} industryCode - 行业代码
   * @returns {string} 行业名称
   */
  getIndustryName(industryCode) {
    const industryNames = {
      manufacturing: '制造业',
      chemical: '化工行业',
      energy: '能源行业',
      healthcare: '医疗行业',
      transportation: '交通运输',
      logistics: '物流行业'
    };
    
    return industryNames[industryCode] || industryCode;
  }
}

module.exports = IndustryTemplateService;
