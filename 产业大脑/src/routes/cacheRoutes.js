const express = require('express');
const router = express.Router();
const cacheController = require('../controllers/cacheController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

/**
 * 缓存管理路由
 * 提供缓存管理和监控功能
 */

// 获取缓存统计信息
router.get('/stats', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  cacheController.getCacheStats
);

// 清除所有缓存
router.delete('/clear', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  cacheController.clearAllCache
);

// 清除指定缓存
router.delete('/:key', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  cacheController.clearCache
);

// 获取指定缓存
router.get('/:key', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  cacheController.getCache
);

// 清除用户相关缓存
router.delete('/user/:userId', 
  authMiddleware, 
  roleMiddleware(['admin', 'user']), 
  cacheController.clearUserRelatedCache
);

// 清除风险评估缓存
router.delete('/risk/:enterpriseId', 
  authMiddleware, 
  roleMiddleware(['admin', 'bank']), 
  cacheController.clearRiskAssessmentCache
);

// 清除按前缀匹配的缓存
router.delete('/prefix', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  cacheController.clearCacheByPrefix
);

// 手动设置缓存
router.post('/set', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  cacheController.setCache
);

module.exports = router;