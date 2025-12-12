const { dataMaskingService } = require('../services/dataMaskingService');

/**
 * 数据脱敏控制器
 * 提供数据脱敏管理功能
 */
class DataMaskingController {
  constructor() {
    this.service = dataMaskingService;
  }

  /**
   * 获取脱敏规则列表
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  getMaskingRules(req, res) {
    try {
      const rules = {
        strategies: Object.keys(this.service.maskingStrategies),
        categories: Object.keys(this.service.sensitiveFields),
        fields: Array.from(this.service.maskingRules.keys()).map(field => ({
          field,
          ...this.service.maskingRules.get(field)
        }))
      };
      
      res.status(200).json({
        success: true,
        data: rules,
        message: '获取脱敏规则成功'
      });
    } catch (error) {
      console.error('获取脱敏规则失败:', error);
      res.status(500).json({
        success: false,
        message: '获取脱敏规则失败',
        error: error.message
      });
    }
  }

  /**
   * 添加自定义脱敏规则
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  addMaskingRule(req, res) {
    try {
      const { fieldName, strategy, category, options } = req.body;
      
      if (!fieldName || !strategy) {
        return res.status(400).json({
          success: false,
          message: '缺少必要参数：字段名或策略'
        });
      }
      
      this.service.addMaskingRule(fieldName, strategy, category, options);
      
      res.status(200).json({
        success: true,
        data: { fieldName, strategy, category, options },
        message: '添加脱敏规则成功'
      });
    } catch (error) {
      console.error('添加脱敏规则失败:', error);
      res.status(500).json({
        success: false,
        message: '添加脱敏规则失败',
        error: error.message
      });
    }
  }

  /**
   * 移除脱敏规则
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  removeMaskingRule(req, res) {
    try {
      const { fieldName } = req.params;
      
      if (!fieldName) {
        return res.status(400).json({
          success: false,
          message: '缺少字段名参数'
        });
      }
      
      this.service.removeMaskingRule(fieldName);
      
      res.status(200).json({
        success: true,
        message: `移除字段 ${fieldName} 的脱敏规则成功`
      });
    } catch (error) {
      console.error('移除脱敏规则失败:', error);
      res.status(500).json({
        success: false,
        message: '移除脱敏规则失败',
        error: error.message
      });
    }
  }

  /**
   * 测试数据脱敏
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  testMasking(req, res) {
    try {
      const { data, strategy, options } = req.body;
      
      if (!data || !strategy) {
        return res.status(400).json({
          success: false,
          message: '缺少必要参数：数据或策略'
        });
      }
      
      const maskedData = this.service.maskValue(data, strategy, options);
      
      res.status(200).json({
        success: true,
        data: {
          original: data,
          masked: maskedData,
          strategy,
          options
        },
        message: '数据脱敏测试成功'
      });
    } catch (error) {
      console.error('数据脱敏测试失败:', error);
      res.status(500).json({
        success: false,
        message: '数据脱敏测试失败',
        error: error.message
      });
    }
  }

  /**
   * 处理敏感数据导出
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  processSensitiveDataExport(req, res) {
    try {
      const { dataList, format, includeOriginal, excludeFields, customRules } = req.body;
      
      if (!dataList || !Array.isArray(dataList)) {
        return res.status(400).json({
          success: false,
          message: '缺少或无效的数据列表'
        });
      }
      
      const options = {
        format: format || 'json',
        includeOriginal: includeOriginal || false,
        excludeFields: excludeFields || [],
        customRules: customRules || {}
      };
      
      const processedData = this.service.processSensitiveDataExport(dataList, options);
      
      res.status(200).json({
        success: true,
        data: processedData,
        message: '敏感数据导出处理成功'
      });
    } catch (error) {
      console.error('处理敏感数据导出失败:', error);
      res.status(500).json({
        success: false,
        message: '处理敏感数据导出失败',
        error: error.message
      });
    }
  }

  /**
   * 根据用户权限进行数据脱敏
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  maskByUserPermission(req, res) {
    try {
      const { data, user } = req.body;
      
      if (!data || !user) {
        return res.status(400).json({
          success: false,
          message: '缺少必要参数：数据或用户信息'
        });
      }
      
      const maskedData = this.service.maskByUserPermission(user, data);
      
      res.status(200).json({
        success: true,
        data: {
          original: data,
          masked: maskedData,
          userRole: user.role
        },
        message: '根据用户权限数据脱敏成功'
      });
    } catch (error) {
      console.error('根据用户权限数据脱敏失败:', error);
      res.status(500).json({
        success: false,
        message: '根据用户权限数据脱敏失败',
        error: error.message
      });
    }
  }

  /**
   * 获取字段脱敏映射
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  getFieldMapping(req, res) {
    try {
      const { data } = req.body;
      
      if (!data) {
        return res.status(400).json({
          success: false,
          message: '缺少数据参数'
        });
      }
      
      const mapping = this.service.generateFieldMapping(data);
      
      res.status(200).json({
        success: true,
        data: mapping,
        message: '获取字段脱敏映射成功'
      });
    } catch (error) {
      console.error('获取字段脱敏映射失败:', error);
      res.status(500).json({
        success: false,
        message: '获取字段脱敏映射失败',
        error: error.message
      });
    }
  }

  /**
   * 根据类别获取字段
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  getFieldsByCategory(req, res) {
    try {
      const { category } = req.params;
      
      if (!category) {
        return res.status(400).json({
          success: false,
          message: '缺少类别参数'
        });
      }
      
      const fields = this.service.getFieldsByCategory(category);
      
      res.status(200).json({
        success: true,
        data: {
          category,
          fields
        },
        message: '获取类别字段成功'
      });
    } catch (error) {
      console.error('获取类别字段失败:', error);
      res.status(500).json({
        success: false,
        message: '获取类别字段失败',
        error: error.message
      });
    }
  }
}

module.exports = new DataMaskingController();