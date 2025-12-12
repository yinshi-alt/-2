const CacheService = require('../services/cacheService');

/**
 * 缓存中间件
 * 提供请求级别和响应级别的缓存功能
 */
class CacheMiddleware {
  constructor() {
    this.cacheService = new CacheService();
  }

  /**
   * 生成基于请求的缓存键
   * @param {object} req - 请求对象
   * @param {string} prefix - 键前缀
   * @returns {string} 缓存键
   */
  generateRequestKey(req, prefix) {
    const params = {
      method: req.method,
      url: req.originalUrl,
      query: req.query,
      user: req.user ? req.user.id : 'anonymous'
    };
    
    return this.cacheService.generateKey(prefix, null, params);
  }

  /**
   * 响应缓存中间件
   * @param {string} prefix - 缓存键前缀
   * @param {string} strategy - 缓存策略
   * @param {number} ttl - 自定义TTL（秒）
   * @returns {function} 中间件函数
   */
  responseCache(prefix, strategy = 'medium', ttl = null) {
    return (req, res, next) => {
      // 只缓存GET请求
      if (req.method !== 'GET') {
        return next();
      }

      const key = this.generateRequestKey(req, prefix);
      
      // 尝试从缓存获取响应
      const cachedResponse = this.cacheService.get(key);
      
      if (cachedResponse) {
        // 返回缓存的响应
        res.status(cachedResponse.status);
        
        // 设置响应头
        if (cachedResponse.headers) {
          Object.keys(cachedResponse.headers).forEach(header => {
            res.set(header, cachedResponse.headers[header]);
          });
        }
        
        // 添加缓存标识头
        res.set('X-Cache', 'HIT');
        res.set('X-Cache-Key', key);
        
        return res.json(cachedResponse.data);
      }
      
      // 拦截res.json方法以缓存响应
      const originalJson = res.json;
      res.json = function(data) {
        // 缓存响应
        const responseToCache = {
          status: res.statusCode,
          headers: res.getHeaders(),
          data: data
        };
        
        cacheService.set(key, responseToCache, strategy, ttl);
        
        // 添加缓存标识头
        res.set('X-Cache', 'MISS');
        res.set('X-Cache-Key', key);
        
        // 调用原始方法
        return originalJson.call(this, data);
      };
      
      next();
    };
  }

  /**
   * 用户会话缓存中间件
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   * @param {function} next - 下一个中间件
   */
  userSessionCache(req, res, next) {
    // 如果用户未认证，跳过
    if (!req.user || !req.user.id) {
      return next();
    }

    const userKey = this.cacheService.generateKey('user', req.user.id);
    
    // 尝试从缓存获取用户会话数据
    const cachedSession = this.cacheService.get(userKey);
    
    if (cachedSession) {
      // 将缓存的会话数据附加到请求
      req.userSession = cachedSession;
      res.set('X-User-Cache', 'HIT');
    } else {
      res.set('X-User-Cache', 'MISS');
    }
    
    next();
  }

  /**
   * 风险评估结果缓存中间件
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   * @param {function} next - 下一个中间件
   */
  riskAssessmentCache(req, res, next) {
    // 只对风险评估相关请求应用缓存
    if (!req.originalUrl.includes('/risk') && !req.originalUrl.includes('/assessment')) {
      return next();
    }

    const assessmentKey = this.cacheService.generateKey('risk', {
      enterpriseId: req.body.enterpriseId || req.query.enterpriseId,
      assessmentType: req.body.type || req.query.type
    });

    // 尝试从缓存获取风险评估结果
    const cachedResult = this.cacheService.get(assessmentKey);
    
    if (cachedResult) {
      res.set('X-Risk-Cache', 'HIT');
      return res.json({
        success: true,
        data: cachedResult,
        cached: true
      });
    }
    
    res.set('X-Risk-Cache', 'MISS');
    
    // 拦截res.json方法以缓存风险评估结果
    const originalJson = res.json;
    res.json = function(data) {
      // 只缓存成功的风险评估结果
      if (data.success && data.data) {
        cacheService.set(assessmentKey, data.data, 'riskAssessment');
      }
      
      return originalJson.call(this, data);
    };
    
    next();
  }

  /**
   * 数据源配置缓存中间件
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   * @param {function} next - 下一个中间件
   */
  dataSourceCache(req, res, next) {
    // 只对数据源相关请求应用缓存
    if (!req.originalUrl.includes('/data-source') && !req.originalUrl.includes('/third-party')) {
      return next();
    }

    const dataSourceKey = this.cacheService.generateKey('dataSource', {
      type: req.params.type || req.query.type,
      id: req.params.id || req.query.id
    });

    // 对于GET请求，尝试从缓存获取
    if (req.method === 'GET') {
      const cachedConfig = this.cacheService.get(dataSourceKey);
      
      if (cachedConfig) {
        res.set('X-DataSource-Cache', 'HIT');
        return res.json({
          success: true,
          data: cachedConfig,
          cached: true
        });
      }
      
      res.set('X-DataSource-Cache', 'MISS');
    }
    
    // 对于PUT、POST、DELETE请求，清除相关缓存
    if (['PUT', 'POST', 'DELETE'].includes(req.method)) {
      this.cacheService.delByPrefix('dataSource');
    }
    
    next();
  }

  /**
   * 清除用户相关缓存
   * @param {string} userId - 用户ID
   */
  clearUserCache(userId) {
    this.cacheService.delByPrefix(`user:${userId}`);
    this.cacheService.delByPrefix(`user_session:${userId}`);
  }

  /**
   * 清除风险评估相关缓存
   * @param {string} enterpriseId - 企业ID
   */
  clearRiskCache(enterpriseId) {
    // 清除特定企业的风险评估缓存
    const keys = this.cacheService.memoryCache.keys();
    const keysToDelete = keys.filter(key => 
      key.startsWith('risk:') && key.includes(enterpriseId)
    );
    
    if (keysToDelete.length > 0) {
      this.cacheService.memoryCache.del(keysToDelete);
    }
  }

  /**
   * 缓存统计中间件
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   * @param {function} next - 下一个中间件
   */
  cacheStats(req, res, next) {
    // 只对管理员的统计请求提供详细信息
    if (!req.originalUrl.includes('/cache/stats')) {
      return next();
    }

    const stats = this.cacheService.getStats();
    res.json({
      success: true,
      data: stats
    });
  }

  /**
   * 缓存管理中间件
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   * @param {function} next - 下一个中间件
   */
  cacheManagement(req, res, next) {
    // 只对管理员的缓存管理请求提供功能
    if (!req.originalUrl.includes('/cache/manage')) {
      return next();
    }

    const { action, key, prefix } = req.body;
    
    switch (action) {
      case 'flush':
        this.cacheService.flush();
        res.json({ success: true, message: '缓存已清空' });
        break;
        
      case 'delete':
        if (key) {
          const deleted = this.cacheService.del(key);
          res.json({ 
            success: true, 
            message: deleted ? '缓存删除成功' : '缓存不存在' 
          });
        } else {
          res.status(400).json({ success: false, message: '缺少缓存键' });
        }
        break;
        
      case 'deleteByPrefix':
        if (prefix) {
          const deletedCount = this.cacheService.delByPrefix(prefix);
          res.json({ 
            success: true, 
            message: `删除了 ${deletedCount} 个缓存项` 
          });
        } else {
          res.status(400).json({ success: false, message: '缺少缓存前缀' });
        }
        break;
        
      default:
        res.status(400).json({ success: false, message: '未知操作' });
    }
  }
}

// 创建单例实例
const cacheMiddleware = new CacheMiddleware();

// 导出缓存服务实例和中间件方法
module.exports = {
  cacheService: cacheMiddleware.cacheService,
  responseCache: cacheMiddleware.responseCache.bind(cacheMiddleware),
  userSessionCache: cacheMiddleware.userSessionCache.bind(cacheMiddleware),
  riskAssessmentCache: cacheMiddleware.riskAssessmentCache.bind(cacheMiddleware),
  dataSourceCache: cacheMiddleware.dataSourceCache.bind(cacheMiddleware),
  clearUserCache: cacheMiddleware.clearUserCache.bind(cacheMiddleware),
  clearRiskCache: cacheMiddleware.clearRiskCache.bind(cacheMiddleware),
  cacheStats: cacheMiddleware.cacheStats.bind(cacheMiddleware),
  cacheManagement: cacheMiddleware.cacheManagement.bind(cacheMiddleware)
};