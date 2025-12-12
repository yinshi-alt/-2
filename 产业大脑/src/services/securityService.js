const dotenv = require('dotenv');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

// 加载环境变量
dotenv.config();

/**
 * 安全服务类
 * 负责数据加密、解密、脱敏等功能，以满足等保2.0的安全要求
 */
class SecurityService {
  constructor() {
    // 加密配置
    this.encryptionConfig = {
      algorithm: process.env.ENCRYPTION_ALGORITHM || 'aes-256-cbc',
      key: crypto.scryptSync(process.env.ENCRYPTION_KEY || 'default-encryption-key', 'salt', 32),
      iv: crypto.scryptSync(process.env.ENCRYPTION_IV || 'default-encryption-iv', 'salt', 16)
    };
    
    // 密码哈希配置
    this.passwordConfig = {
      saltRounds: parseInt(process.env.PASSWORD_SALT_ROUNDS) || 10
    };
    
    // 脱敏规则配置
    this.desensitizationRules = {
      phone: {
        pattern: /^(\d{3})\d{4}(\d{4})$/, // 手机号脱敏规则：保留前3位和后4位
        replacement: '$1****$2'
      },
      idCard: {
        pattern: /^(\d{6})\d{8}(\d{4})$/, // 身份证号脱敏规则：保留前6位和后4位
        replacement: '$1********$2'
      },
      bankCard: {
        pattern: /^(\d{4})\d+(\d{4})$/, // 银行卡号脱敏规则：保留前4位和后4位
        replacement: '$1**** **** **** $2'
      },
      email: {
        pattern: /^(\w)[\w.-]*@([\w-]+\.)+[a-zA-Z]{2,}$/, // 邮箱脱敏规则：保留首字母和域名
        replacement: '$1****@$2'
      },
      name: {
        pattern: /^(.)(.*)$/, // 姓名脱敏规则：保留姓氏
        replacement: '$1***'
      }
    };
  }

  /**
   * 加密数据
   * @param {string} data - 待加密的数据
   * @returns {string} 加密后的数据（base64格式）
   */
  encryptData(data) {
    try {
      // 创建加密器
      const cipher = crypto.createCipheriv(
        this.encryptionConfig.algorithm,
        this.encryptionConfig.key,
        this.encryptionConfig.iv
      );
      
      // 执行加密
      let encrypted = cipher.update(data, 'utf8', 'base64');
      encrypted += cipher.final('base64');
      
      return encrypted;
    } catch (error) {
      console.error('加密数据失败:', error);
      throw new Error(`加密数据失败: ${error.message}`);
    }
  }

  /**
   * 解密数据
   * @param {string} encryptedData - 加密后的数据（base64格式）
   * @returns {string} 解密后的数据
   */
  decryptData(encryptedData) {
    try {
      // 创建解密器
      const decipher = crypto.createDecipheriv(
        this.encryptionConfig.algorithm,
        this.encryptionConfig.key,
        this.encryptionConfig.iv
      );
      
      // 执行解密
      let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      console.error('解密数据失败:', error);
      throw new Error(`解密数据失败: ${error.message}`);
    }
  }

  /**
   * 对数据进行脱敏处理
   * @param {string} data - 待脱敏的数据
   * @param {string} type - 数据类型（phone/idCard/bankCard/email/name）
   * @returns {string} 脱敏后的数据
   */
  desensitizeData(data, type) {
    try {
      // 验证数据类型
      if (!this.desensitizationRules[type]) {
        throw new Error(`不支持的数据类型: ${type}`);
      }
      
      // 验证数据是否为空
      if (!data) {
        return data;
      }
      
      // 执行脱敏处理
      const rule = this.desensitizationRules[type];
      return data.replace(rule.pattern, rule.replacement);
    } catch (error) {
      console.error('数据脱敏失败:', error);
      throw new Error(`数据脱敏失败: ${error.message}`);
    }
  }

  /**
   * 批量脱敏数据
   * @param {Object} dataObject - 待脱敏的数据对象
   * @param {Object} fieldRules - 字段脱敏规则，格式：{ fieldName: type }
   * @returns {Object} 脱敏后的数据对象
   */
  desensitizeBatch(dataObject, fieldRules) {
    try {
      // 复制数据对象，避免修改原对象
      const result = { ...dataObject };
      
      // 对每个字段执行脱敏处理
      for (const [field, type] of Object.entries(fieldRules)) {
        if (result[field]) {
          result[field] = this.desensitizeData(result[field], type);
        }
      }
      
      return result;
    } catch (error) {
      console.error('批量数据脱敏失败:', error);
      throw new Error(`批量数据脱敏失败: ${error.message}`);
    }
  }

  /**
   * 对密码进行哈希处理
   * @param {string} password - 待哈希的密码
   * @returns {Promise<string>} 哈希后的密码
   */
  async hashPassword(password) {
    try {
      // 使用bcrypt对密码进行哈希处理
      const hashedPassword = await bcrypt.hash(password, this.passwordConfig.saltRounds);
      return hashedPassword;
    } catch (error) {
      console.error('密码哈希失败:', error);
      throw new Error(`密码哈希失败: ${error.message}`);
    }
  }

  /**
   * 验证密码
   * @param {string} password - 待验证的密码
   * @param {string} hashedPassword - 哈希后的密码
   * @returns {Promise<boolean>} 验证结果
   */
  async verifyPassword(password, hashedPassword) {
    try {
      // 使用bcrypt验证密码
      const isValid = await bcrypt.compare(password, hashedPassword);
      return isValid;
    } catch (error) {
      console.error('密码验证失败:', error);
      throw new Error(`密码验证失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 生成数据的哈希值，用于数据完整性校验
   * @param {string|Buffer} data - 待计算哈希的数据
   * @param {string} algorithm - 哈希算法，默认为sha256
   * @returns {string} 哈希值
   */
  generateHash(data, algorithm = 'sha256') {
    try {
      // 创建哈希对象
      const hash = crypto.createHash(algorithm);
      
      // 更新哈希数据
      hash.update(data);
      
      // 获取哈希值（十六进制格式）
      return hash.digest('hex');
    } catch (error) {
      console.error('生成哈希值失败:', error);
      throw new Error(`生成哈希值失败: ${error.message}`);
    }
  }

  /**
   * 生成随机字符串
   * @param {number} length - 随机字符串长度
   * @returns {string} 随机字符串
   */
  generateRandomString(length = 32) {
    try {
      // 生成随机字节
      const buffer = crypto.randomBytes(length);
      
      // 转换为十六进制字符串
      return buffer.toString('hex');
    } catch (error) {
      console.error('生成随机字符串失败:', error);
      throw new Error(`生成随机字符串失败: ${error.message}`);
    }
  }

  /**
   * 验证数据完整性
   * @param {string|Buffer} data - 待验证的数据
   * @param {string} expectedHash - 期望的哈希值
   * @param {string} algorithm - 哈希算法，默认为sha256
   * @returns {boolean} 验证结果
   */
  verifyDataIntegrity(data, expectedHash, algorithm = 'sha256') {
    try {
      // 计算数据的哈希值
      const actualHash = this.generateHash(data, algorithm);
      
      // 比较哈希值
      return actualHash === expectedHash;
    } catch (error) {
      console.error('验证数据完整性失败:', error);
      throw new Error(`验证数据完整性失败: ${error.message}`);
    }
  }

  /**
   * 获取安全的随机数
   * @param {number} min - 最小值
   * @param {number} max - 最大值
   * @returns {number} 安全的随机数
   */
  getSecureRandom(min, max) {
    try {
      // 生成安全的随机字节
      const buffer = crypto.randomBytes(4);
      const randomUint32 = buffer.readUInt32BE(0);
      
      // 将随机数映射到指定范围
      return min + (randomUint32 % (max - min + 1));
    } catch (error) {
      console.error('生成安全随机数失败:', error);
      throw new Error(`生成安全随机数失败: ${error.message}`);
    }
  }

  /**
   * 生成加密签名
   * @param {string} data - 待签名的数据
   * @returns {string} 加密签名
   */
  generateSignature(data) {
    try {
      // 创建HMAC对象
      const hmac = crypto.createHmac('sha256', this.encryptionConfig.key);
      
      // 更新HMAC数据
      hmac.update(data);
      
      // 获取签名
      return hmac.digest('hex');
    } catch (error) {
      console.error('生成加密签名失败:', error);
      throw new Error(`生成加密签名失败: ${error.message}`);
    }
  }

  /**
   * 验证加密签名
   * @param {string} data - 待验证的数据
   * @param {string} signature - 加密签名
   * @returns {boolean} 验证结果
   */
  verifySignature(data, signature) {
    try {
      // 生成数据的签名
      const expectedSignature = this.generateSignature(data);
      
      // 比较签名
      return expectedSignature === signature;
    } catch (error) {
      console.error('验证加密签名失败:', error);
      throw new Error(`验证加密签名失败: ${error.message}`);
    }
  }

  /**
   * 数据脱敏中间件
   * @param {Object} fieldRules - 字段脱敏规则，格式：{ fieldName: type }
   * @returns {Function} 中间件函数
   */
  desensitizationMiddleware(fieldRules) {
    const self = this;
    return function(req, res, next) {
      // 重写res.json方法，对响应数据进行脱敏处理
      const originalJson = res.json;
      res.json = function(data) {
        if (data && typeof data === 'object' && data.success && data.data) {
          // 对data.data进行脱敏处理
          data.data = self.desensitizeBatch(data.data, fieldRules);
        }
        return originalJson.call(this, data);
      };
      next();
    };
  }
}

module.exports = SecurityService;
