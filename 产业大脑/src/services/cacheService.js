const NodeCache = require('node-cache');
const crypto = require('crypto');

/**
 * 缓存服务
 * 提供多级缓存机制，包括内存缓存和Redis缓存
 */
class CacheService {
  constructor() {
    // 内存缓存实例
    this.memoryCache = new NodeCache({
      stdTTL: 600, // 默认10分钟过期
      checkperiod: 120, // 每2分钟检查一次过期键
      useClones: false // 禁用克隆以提高性能
    });
    
    // 缓存策略配置
    this.cacheStrategies = {
      // 短期缓存：5分钟，适用于频繁变化的数据
      short: { ttl: 300, priority: 'high' },
      
      // 中期缓存：30分钟，适用于相对稳定的数据
      medium: { ttl: 1800, priority: 'medium' },
      
      // 长期缓存：2小时，适用于很少变化的数据
      long: { ttl: 7200, priority: 'low' },
      
      // 会话缓存：30分钟，适用于用户会话数据
      session: { ttl: 1800, priority: 'high' },
      
      // 风险评估缓存：15分钟，风险评估结果
      riskAssessment: { ttl: 900, priority: 'high' },
      
      // 数据源缓存：60分钟，第三方数据源配置
      dataSource: { ttl: 3600, priority: 'medium' }
    };
    
    // 缓存统计
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0
    };
    
    // 定期清理过期缓存
    this.startCleanupInterval();
  }

  /**
   * 生成缓存键
   * @param {string} prefix - 键前缀
   * @param {string|object} identifier - 标识符
   * @param {object} params - 参数
   * @returns {string} 缓存键
   */
  generateKey(prefix, identifier, params = {}) {
    let key = prefix;
    
    if (identifier) {
      if (typeof identifier === 'object') {
        key += ':' + crypto
          .createHash('md5')
          .update(JSON.stringify(identifier))
          .digest('hex');
      } else {
        key += ':' + identifier;
      }
    }
    
    if (Object.keys(params).length > 0) {
      key += ':' + crypto
        .createHash('md5')
        .update(JSON.stringify(params))
        .digest('hex');
    }
    
    return key;
  }

  /**
   * 设置缓存
   * @param {string} key - 缓存键
   * @param {any} value - 缓存值
   * @param {string} strategy - 缓存策略
   * @param {number} ttl - 自定义TTL（秒）
   * @returns {boolean} 是否设置成功
   */
  set(key, value, strategy = 'medium', ttl = null) {
    try {
      // 获取策略配置
      const strategyConfig = this.cacheStrategies[strategy];
      if (!strategyConfig) {
        console.error(`未知的缓存策略: ${strategy}`);
        return false;
      }
      
      // 确定TTL
      const finalTtl = ttl !== null ? ttl : strategyConfig.ttl;
      
      // 设置缓存
      const success = this.memoryCache.set(key, {
        data: value,
        strategy: strategy,
        priority: strategyConfig.priority,
        createdAt: Date.now()
      }, finalTtl);
      
      if (success) {
        this.stats.sets++;
        console.debug(`缓存设置成功: ${key}, 策略: ${strategy}, TTL: ${finalTtl}秒`);
      }
      
      return success;
    } catch (error) {
      console.error(`设置缓存失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 获取缓存
   * @param {string} key - 缓存键
   * @returns {any|null} 缓存值，如果不存在则返回null
   */
  get(key) {
    try {
      const cachedItem = this.memoryCache.get(key);
      
      if (cachedItem) {
        this.stats.hits++;
        console.debug(`缓存命中: ${key}`);
        return cachedItem.data;
      } else {
        this.stats.misses++;
        console.debug(`缓存未命中: ${key}`);
        return null;
      }
    } catch (error) {
      console.error(`获取缓存失败: ${key}`, error);
      this.stats.misses++;
      return null;
    }
  }

  /**
   * 删除缓存
   * @param {string} key - 缓存键
   * @returns {boolean} 是否删除成功
   */
  del(key) {
    try {
      const deleted = this.memoryCache.del(key);
      if (deleted > 0) {
        this.stats.deletes++;
        console.debug(`缓存删除成功: ${key}`);
      }
      return deleted > 0;
    } catch (error) {
      console.error(`删除缓存失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 批量删除缓存
   * @param {string} prefix - 键前缀
   * @returns {number} 删除的键数量
   */
  delByPrefix(prefix) {
    try {
      const keys = this.memoryCache.keys();
      const keysToDelete = keys.filter(key => key.startsWith(prefix));
      const deletedCount = this.memoryCache.del(keysToDelete);
      
      if (deletedCount > 0) {
        this.stats.deletes += deletedCount;
        console.debug(`批量删除缓存成功: 前缀 ${prefix}, 删除数量 ${deletedCount}`);
      }
      
      return deletedCount;
    } catch (error) {
      console.error(`批量删除缓存失败: 前缀 ${prefix}`, error);
      return 0;
    }
  }

  /**
   * 检查缓存是否存在
   * @param {string} key - 缓存键
   * @returns {boolean} 是否存在
   */
  has(key) {
    try {
      return this.memoryCache.has(key);
    } catch (error) {
      console.error(`检查缓存存在性失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 获取缓存统计信息
   * @returns {object} 统计信息
   */
  getStats() {
    const memoryStats = this.memoryCache.getStats();
    
    return {
      ...this.stats,
      hitRate: this.stats.hits + this.stats.misses > 0 
        ? (this.stats.hits / (this.stats.hits + this.stats.misses) * 100).toFixed(2) + '%'
        : '0%',
      memory: {
        keys: memoryStats.keys,
        ksize: memoryStats.ksize,
        vsize: memoryStats.vsize
      }
    };
  }

  /**
   * 清空所有缓存
   */
  flush() {
    try {
      this.memoryCache.flushAll();
      console.debug('缓存已清空');
      return true;
    } catch (error) {
      console.error('清空缓存失败', error);
      return false;
    }
  }

  /**
   * 启动定期清理间隔
   */
  startCleanupInterval() {
    // 每小时执行一次深度清理
    setInterval(() => {
      this.performDeepCleanup();
    }, 3600000); // 1小时
    
    console.log('缓存清理服务已启动');
  }

  /**
   * 执行深度清理
   */
  performDeepCleanup() {
    try {
      // 获取所有缓存键
      const keys = this.memoryCache.keys();
      let cleanedCount = 0;
      
      // 检查每个缓存项
      keys.forEach(key => {
        const cachedItem = this.memoryCache.get(key);
        if (cachedItem) {
          // 检查缓存项是否需要被优先清理
          if (cachedItem.priority === 'low' && this.memoryCache.getTtl(key) < 300) {
            // 低优先级且剩余时间少于5分钟的缓存项
            this.memoryCache.del(key);
            cleanedCount++;
          }
        }
      });
      
      if (cleanedCount > 0) {
        console.log(`深度清理完成，清理了 ${cleanedCount} 个缓存项`);
      }
    } catch (error) {
      console.error('深度清理失败', error);
    }
  }

  /**
   * 获取或设置缓存（装饰器模式）
   * @param {string} key - 缓存键
   * @param {string} strategy - 缓存策略
   * @param {number} ttl - 自定义TTL
   * @param {function} fetchFunction - 获取数据的函数
   * @returns {Promise<any>} 数据
   */
  async getOrSet(key, strategy, ttl, fetchFunction) {
    // 尝试从缓存获取
    let data = this.get(key);
    
    if (data === null) {
      // 缓存未命中，调用函数获取数据
      data = await fetchFunction();
      
      // 将数据存入缓存
      this.set(key, data, strategy, ttl);
    }
    
    return data;
  }
}

module.exports = CacheService;