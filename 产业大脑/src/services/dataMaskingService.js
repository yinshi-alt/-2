const crypto = require('crypto');

/**
 * 数据脱敏服务
 * 提供多种数据脱敏策略和方法
 */
class DataMaskingService {
  constructor() {
    // 脱敏策略配置
    this.maskingStrategies = {
      // 姓名：保留第一个字符，其余用*替代
      name: (value) => {
        if (!value || value.length <= 1) return value;
        return value.charAt(0) + '*'.repeat(value.length - 1);
      },
      
      // 身份证号：保留前3位和后4位
      idCard: (value) => {
        if (!value || value.length < 7) return value;
        return value.substring(0, 3) + '*'.repeat(value.length - 7) + value.substring(value.length - 4);
      },
      
      // 手机号：保留前3位和后4位
      phone: (value) => {
        if (!value || value.length < 7) return value;
        return value.substring(0, 3) + '*'.repeat(value.length - 7) + value.substring(value.length - 4);
      },
      
      // 邮箱：保留@前的第一个字符和@后的域名
      email: (value) => {
        if (!value || !value.includes('@')) return value;
        const [local, domain] = value.split('@');
        if (local.length <= 1) return `${local}@${domain}`;
        return `${local.charAt(0)}${'*'.repeat(local.length - 1)}@${domain}`;
      },
      
      // 银行卡号：保留前4位和后4位
      bankCard: (value) => {
        if (!value || value.length < 8) return value;
        return value.substring(0, 4) + '*'.repeat(value.length - 8) + value.substring(value.length - 4);
      },
      
      // 地址：保留省市区，其余用*替代
      address: (value) => {
        if (!value) return value;
        const parts = value.match(/(.+?[省市区])/);
        if (parts && parts[1]) {
          return parts[1] + '*'.repeat(value.length - parts[1].length);
        }
        return '*'.repeat(value.length);
      },
      
      // 公司名称：保留前两个字和后两个字
      companyName: (value) => {
        if (!value || value.length <= 4) return value;
        return value.substring(0, 2) + '*'.repeat(value.length - 4) + value.substring(value.length - 2);
      },
      
      // 统一社会信用代码：保留前两位和后两位
      creditCode: (value) => {
        if (!value || value.length < 4) return value;
        return value.substring(0, 2) + '*'.repeat(value.length - 4) + value.substring(value.length - 2);
      },
      
      // 金额：模糊处理，不显示精确值
      amount: (value) => {
        if (!value) return value;
        const num = parseFloat(value);
        if (isNaN(num)) return value;
        
        if (num < 1000) return '***';
        if (num < 10000) return '***';
        if (num < 100000) return '****';
        if (num < 1000000) return '*****';
        return '******';
      },
      
      // 自定义：按配置的规则脱敏
      custom: (value, options) => {
        const { prefixLength = 0, suffixLength = 0, maskChar = '*', preserveLength = true } = options || {};
        
        if (!value) return value;
        
        const totalLength = value.length;
        const prefix = value.substring(0, prefixLength);
        const suffix = value.substring(totalLength - suffixLength);
        const middleLength = totalLength - prefixLength - suffixLength;
        
        if (middleLength <= 0) return value;
        
        const middle = maskChar.repeat(middleLength);
        return prefix + middle + suffix;
      }
    };
    
    // 敏感字段配置
    this.sensitiveFields = {
      // 个人信息
      personal: [
        { field: 'name', strategy: 'name' },
        { field: 'idCard', strategy: 'idCard' },
        { field: 'phone', strategy: 'phone' },
        { field: 'email', strategy: 'email' },
        { field: 'address', strategy: 'address' }
      ],
      
      // 企业信息
      enterprise: [
        { field: 'companyName', strategy: 'companyName' },
        { field: 'creditCode', strategy: 'creditCode' },
        { field: 'legalRepresentative', strategy: 'name' },
        { field: 'contactPhone', strategy: 'phone' },
        { field: 'registeredAddress', strategy: 'address' }
      ],
      
      // 金融信息
      financial: [
        { field: 'bankCard', strategy: 'bankCard' },
        { field: 'accountNumber', strategy: 'bankCard' },
        { field: 'amount', strategy: 'amount' },
        { field: 'transactionAmount', strategy: 'amount' }
      ]
    };
    
    // 脱敏规则
    this.maskingRules = new Map();
    
    // 初始化默认规则
    this.initializeDefaultRules();
  }

  /**
   * 初始化默认脱敏规则
   */
  initializeDefaultRules() {
    // 默认规则：根据字段名匹配
    Object.keys(this.sensitiveFields).forEach(category => {
      this.sensitiveFields[category].forEach(({ field, strategy }) => {
        this.maskingRules.set(field, { strategy, category });
      });
    });
    
    // 添加常见字段名的同义词
    const synonyms = {
      'name': ['姓名', 'userName', 'fullName', '真实姓名'],
      'phone': ['mobile', 'phoneNumber', '电话', '手机号', '联系电话'],
      'idCard': ['idCardNumber', '身份证号', '身份证号码', '证件号'],
      'email': ['emailAddress', '邮箱地址', '电子邮箱'],
      'address': ['homeAddress', '居住地址', '家庭地址'],
      'companyName': ['enterprise', '企业名称', '单位名称'],
      'creditCode': ['organizationCode', '组织机构代码', '社会信用代码'],
      'bankCard': ['cardNumber', '卡号', '银行卡号'],
      'amount': ['money', '金额', '款项', '交易金额']
    };
    
    Object.keys(synonyms).forEach(field => {
      const rule = this.maskingRules.get(field);
      if (rule) {
        synonyms[field].forEach(synonym => {
          this.maskingRules.set(synonym, rule);
        });
      }
    });
  }

  /**
   * 添加自定义脱敏规则
   * @param {string} fieldName - 字段名
   * @param {string} strategy - 脱敏策略名称
   * @param {string} category - 字段类别
   * @param {object} options - 自定义选项
   */
  addMaskingRule(fieldName, strategy, category = 'custom', options = {}) {
    this.maskingRules.set(fieldName, { strategy, category, options });
  }

  /**
   * 移除脱敏规则
   * @param {string} fieldName - 字段名
   */
  removeMaskingRule(fieldName) {
    this.maskingRules.delete(fieldName);
  }

  /**
   * 获取字段脱敏规则
   * @param {string} fieldName - 字段名
   * @returns {object|null} 脱敏规则
   */
  getMaskingRule(fieldName) {
    // 精确匹配
    if (this.maskingRules.has(fieldName)) {
      return this.maskingRules.get(fieldName);
    }
    
    // 模糊匹配（包含字段名）
    for (const [key, rule] of this.maskingRules) {
      if (fieldName.toLowerCase().includes(key.toLowerCase()) || 
          key.toLowerCase().includes(fieldName.toLowerCase())) {
        return rule;
      }
    }
    
    return null;
  }

  /**
   * 对单个值进行脱敏
   * @param {string} value - 原始值
   * @param {string} strategy - 脱敏策略名称
   * @param {object} options - 自定义选项
   * @returns {string} 脱敏后的值
   */
  maskValue(value, strategy, options = {}) {
    if (!value || value === '' || value === null || value === undefined) {
      return value;
    }
    
    const strategyFunction = this.maskingStrategies[strategy];
    if (!strategyFunction) {
      console.warn(`未知的脱敏策略: ${strategy}`);
      return value;
    }
    
    try {
      return strategyFunction(value, options);
    } catch (error) {
      console.error(`应用脱敏策略 ${strategy} 失败:`, error);
      return value;
    }
  }

  /**
   * 对对象中的敏感字段进行脱敏
   * @param {object} obj - 原始对象
   * @param {array} excludeFields - 排除的字段列表
   * @returns {object} 脱敏后的对象
   */
  maskObject(obj, excludeFields = []) {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }
    
    const result = {};
    
    for (const [key, value] of Object.entries(obj)) {
      // 检查是否在排除列表中
      if (excludeFields.includes(key)) {
        result[key] = value;
        continue;
      }
      
      // 获取脱敏规则
      const rule = this.getMaskingRule(key);
      
      if (rule && typeof value === 'string') {
        // 应用脱敏
        result[key] = this.maskValue(value, rule.strategy, rule.options);
      } else if (Array.isArray(value)) {
        // 处理数组
        result[key] = value.map(item => {
          if (typeof item === 'object') {
            return this.maskObject(item, excludeFields);
          }
          return item;
        });
      } else if (typeof value === 'object' && value !== null) {
        // 递归处理嵌套对象
        result[key] = this.maskObject(value, excludeFields);
      } else {
        // 其他类型直接复制
        result[key] = value;
      }
    }
    
    return result;
  }

  /**
   * 对数组中的敏感字段进行脱敏
   * @param {array} arr - 原始数组
   * @param {array} excludeFields - 排除的字段列表
   * @returns {array} 脱敏后的数组
   */
  maskArray(arr, excludeFields = []) {
    if (!Array.isArray(arr)) {
      return arr;
    }
    
    return arr.map(item => {
      if (typeof item === 'object') {
        return this.maskObject(item, excludeFields);
      }
      return item;
    });
  }

  /**
   * 根据字段类别获取脱敏配置
   * @param {string} category - 字段类别
   * @returns {array} 字段配置列表
   */
  getFieldsByCategory(category) {
    return this.sensitiveFields[category] || [];
  }

  /**
   * 生成字段脱敏映射表
   * @param {object} data - 原始数据
   * @returns {object} 字段映射表
   */
  generateFieldMapping(data) {
    const mapping = {};
    
    if (Array.isArray(data)) {
      // 处理数组数据
      data.forEach(item => {
        if (typeof item === 'object') {
          this.extractFieldsFromObject(item, mapping);
        }
      });
    } else if (typeof data === 'object') {
      // 处理对象数据
      this.extractFieldsFromObject(data, mapping);
    }
    
    return mapping;
  }

  /**
   * 从对象中提取字段映射关系
   * @param {object} obj - 对象
   * @param {object} mapping - 映射表
   */
  extractFieldsFromObject(obj, mapping) {
    for (const key of Object.keys(obj)) {
      if (!mapping[key]) {
        const rule = this.getMaskingRule(key);
        if (rule) {
          mapping[key] = {
            strategy: rule.strategy,
            category: rule.category,
            options: rule.options
          };
        }
      }
    }
  }

  /**
   * 创建数据脱敏中间件
   * @param {array} excludeFields - 排除的字段列表
   * @returns {function} 中间件函数
   */
  createDataMaskingMiddleware(excludeFields = []) {
    return (req, res, next) => {
      // 拦截res.json方法
      const originalJson = res.json;
      
      res.json = function(data) {
        try {
          // 对响应数据进行脱敏
          let maskedData;
          
          if (Array.isArray(data)) {
            maskedData = data.map(item => {
              if (typeof item === 'object' && item.data) {
                return {
                  ...item,
                  data: dataMaskingService.maskObject(item.data, excludeFields)
                };
              }
              return item;
            });
          } else if (data && typeof data === 'object' && data.data) {
            maskedData = {
              ...data,
              data: dataMaskingService.maskObject(data.data, excludeFields)
            };
          } else {
            maskedData = data;
          }
          
          // 添加脱敏标识头
          res.set('X-Data-Masked', 'true');
          
          return originalJson.call(this, maskedData);
        } catch (error) {
          console.error('数据脱敏失败:', error);
          // 脱敏失败时返回原始数据
          res.set('X-Data-Masked', 'false');
          return originalJson.call(this, data);
        }
      };
      
      next();
    };
  }

  /**
   * 根据用户权限动态脱敏
   * @param {object} user - 用户对象
   * @param {object} data - 数据对象
   * @returns {object} 脱敏后的数据
   */
  maskByUserPermission(user, data) {
    // 根据用户角色确定脱敏级别
    let excludeCategories = [];
    
    switch (user.role) {
      case 'admin':
        // 管理员可以看到所有数据
        return data;
        
      case 'bank':
        // 银行不能看到个人敏感信息
        excludeCategories = ['personal'];
        break;
        
      case 'enterprise':
        // 企业不能看到其他企业的敏感信息
        excludeCategories = ['enterprise'];
        break;
        
      case 'core_enterprise':
        // 核心企业可以看到更多信息
        excludeCategories = ['personal'];
        break;
        
      default:
        // 默认脱敏所有敏感信息
        excludeCategories = ['personal', 'enterprise', 'financial'];
    }
    
    // 根据排除的类别生成排除字段列表
    const excludeFields = [];
    excludeCategories.forEach(category => {
      const fields = this.getFieldsByCategory(category);
      fields.forEach(({ field }) => {
        excludeFields.push(field);
      });
    });
    
    return this.maskObject(data, excludeFields);
  }

  /**
   * 批量处理敏感数据导出
   * @param {array} dataList - 数据列表
   * @param {object} options - 选项
   * @returns {array} 处理后的数据
   */
  processSensitiveDataExport(dataList, options = {}) {
    const {
      format = 'json',
      includeOriginal = false,
      excludeFields = [],
      customRules = {}
    } = options;
    
    // 添加自定义规则
    Object.keys(customRules).forEach(field => {
      const { strategy, category, options: ruleOptions } = customRules[field];
      this.addMaskingRule(field, strategy, category, ruleOptions);
    });
    
    // 处理数据
    const processedData = this.maskArray(dataList, excludeFields);
    
    // 根据格式返回结果
    if (format === 'csv') {
      // 这里可以实现CSV格式的处理
      return processedData;
    }
    
    if (includeOriginal) {
      return {
        original: dataList,
        masked: processedData,
        mapping: this.generateFieldMapping(dataList)
      };
    }
    
    return processedData;
  }
}

// 创建单例实例
const dataMaskingService = new DataMaskingService();

module.exports = {
  DataMaskingService,
  dataMaskingService,
  createDataMaskingMiddleware: dataMaskingService.createDataMaskingMiddleware.bind(dataMaskingService),
  maskByUserPermission: dataMaskingService.maskByUserPermission.bind(dataMaskingService),
  processSensitiveDataExport: dataMaskingService.processSensitiveDataExport.bind(dataMaskingService)
};