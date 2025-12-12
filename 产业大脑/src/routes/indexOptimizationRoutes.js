const express = require('express');
const router = express.Router();
const indexOptimizationController = require('../controllers/indexOptimizationController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

/**
 * 索引优化路由
 * 提供数据库索引优化功能
 */

// 创建所有优化索引
router.post('/indexes/create', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  indexOptimizationController.createAllIndexes
);

// 分析表索引
router.get('/analyze/:tableName', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  indexOptimizationController.analyzeTableIndexes
);

// 获取慢查询分析
router.get('/slow-queries', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  indexOptimizationController.getSlowQueryAnalysis
);

// 生成优化报告
router.get('/report', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  indexOptimizationController.generateOptimizationReport
);

// 保存优化报告
router.post('/report/save', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  indexOptimizationController.saveOptimizationReport
);

module.exports = router;