const { cacheService, clearUserCache, clearRiskCache } = require('../middleware/cacheMiddleware');

/**
 * 缓存控制器
 * 提供缓存管理和统计功能
 */
class CacheController {
  /**
   * 获取缓存统计信息
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  getCacheStats(req, res) {
    try {
      const stats = cacheService.getStats();
      
      res.status(200).json({
        success: true,
        data: stats,
        message: '获取缓存统计信息成功'
      });
    } catch (error) {
      console.error('获取缓存统计信息失败:', error);
      res.status(500).json({
        success: false,
        message: '获取缓存统计信息失败',
        error: error.message
      });
    }
  }

  /**
   * 清除所有缓存
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  clearAllCache(req, res) {
    try {
      const cleared = cacheService.flush();
      
      res.status(200).json({
        success: cleared,
        message: cleared ? '缓存已清空' : '清空缓存失败'
      });
    } catch (error) {
      console.error('清空缓存失败:', error);
      res.status(500).json({
        success: false,
        message: '清空缓存失败',
        error: error.message
      });
    }
  }

  /**
   * 清除指定缓存
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  clearCache(req, res) {
    try {
      const { key } = req.params;
      
      if (!key) {
        return res.status(400).json({
          success: false,
          message: '缺少缓存键参数'
        });
      }
      
      const deleted = cacheService.del(key);
      
      res.status(200).json({
        success: true,
        message: deleted ? '缓存删除成功' : '缓存不存在或已过期',
        deleted
      });
    } catch (error) {
      console.error('删除缓存失败:', error);
      res.status(500).json({
        success: false,
        message: '删除缓存失败',
        error: error.message
      });
    }
  }

  /**
   * 清除用户相关缓存
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  clearUserRelatedCache(req, res) {
    try {
      const { userId } = req.params;
      
      if (!userId) {
        return res.status(400).json({
          success: false,
          message: '缺少用户ID参数'
        });
      }
      
      clearUserCache(userId);
      
      res.status(200).json({
        success: true,
        message: `用户 ${userId} 相关缓存已清除`
      });
    } catch (error) {
      console.error('清除用户缓存失败:', error);
      res.status(500).json({
        success: false,
        message: '清除用户缓存失败',
        error: error.message
      });
    }
  }

  /**
   * 清除风险评估缓存
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  clearRiskAssessmentCache(req, res) {
    try {
      const { enterpriseId } = req.params;
      
      if (!enterpriseId) {
        return res.status(400).json({
          success: false,
          message: '缺少企业ID参数'
        });
      }
      
      clearRiskCache(enterpriseId);
      
      res.status(200).json({
        success: true,
        message: `企业 ${enterpriseId} 风险评估缓存已清除`
      });
    } catch (error) {
      console.error('清除风险评估缓存失败:', error);
      res.status(500).json({
        success: false,
        message: '清除风险评估缓存失败',
        error: error.message
      });
    }
  }

  /**
   * 清除按前缀匹配的缓存
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  clearCacheByPrefix(req, res) {
    try {
      const { prefix } = req.body;
      
      if (!prefix) {
        return res.status(400).json({
          success: false,
          message: '缺少缓存前缀参数'
        });
      }
      
      const deletedCount = cacheService.delByPrefix(prefix);
      
      res.status(200).json({
        success: true,
        message: `已清除 ${deletedCount} 个匹配前缀 "${prefix}" 的缓存项`,
        deletedCount
      });
    } catch (error) {
      console.error('清除按前缀匹配的缓存失败:', error);
      res.status(500).json({
        success: false,
        message: '清除缓存失败',
        error: error.message
      });
    }
  }

  /**
   * 手动设置缓存
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  setCache(req, res) {
    try {
      const { key, value, strategy = 'medium', ttl } = req.body;
      
      if (!key || value === undefined) {
        return res.status(400).json({
          success: false,
          message: '缺少缓存键或值参数'
        });
      }
      
      const set = cacheService.set(key, value, strategy, ttl);
      
      res.status(200).json({
        success: set,
        message: set ? '缓存设置成功' : '缓存设置失败',
        key,
        strategy,
        ttl: ttl || 'default'
      });
    } catch (error) {
      console.error('设置缓存失败:', error);
      res.status(500).json({
        success: false,
        message: '设置缓存失败',
        error: error.message
      });
    }
  }

  /**
   * 获取指定缓存
   * @param {object} req - 请求对象
   * @param {object} res - 响应对象
   */
  getCache(req, res) {
    try {
      const { key } = req.params;
      
      if (!key) {
        return res.status(400).json({
          success: false,
          message: '缺少缓存键参数'
        });
      }
      
      const value = cacheService.get(key);
      const exists = cacheService.has(key);
      
      res.status(200).json({
        success: true,
        data: {
          key,
          value,
          exists
        },
        message: exists ? '缓存获取成功' : '缓存不存在'
      });
    } catch (error) {
      console.error('获取缓存失败:', error);
      res.status(500).json({
        success: false,
        message: '获取缓存失败',
        error: error.message
      });
    }
  }
}

module.exports = new CacheController();