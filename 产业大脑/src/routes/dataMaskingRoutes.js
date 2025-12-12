const express = require('express');
const router = express.Router();
const dataMaskingController = require('../controllers/dataMaskingController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

/**
 * 数据脱敏路由
 * 提供数据脱敏管理功能
 */

// 获取脱敏规则列表
router.get('/rules', 
  authMiddleware, 
  roleMiddleware(['admin', 'bank']), 
  dataMaskingController.getMaskingRules
);

// 添加自定义脱敏规则
router.post('/rules', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  dataMaskingController.addMaskingRule
);

// 移除脱敏规则
router.delete('/rules/:fieldName', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  dataMaskingController.removeMaskingRule
);

// 测试数据脱敏
router.post('/test', 
  authMiddleware, 
  roleMiddleware(['admin', 'bank']), 
  dataMaskingController.testMasking
);

// 处理敏感数据导出
router.post('/export', 
  authMiddleware, 
  roleMiddleware(['admin', 'bank', 'enterprise']), 
  dataMaskingController.processSensitiveDataExport
);

// 根据用户权限进行数据脱敏
router.post('/mask-by-permission', 
  authMiddleware, 
  roleMiddleware(['admin', 'bank', 'enterprise']), 
  dataMaskingController.maskByUserPermission
);

// 获取字段脱敏映射
router.post('/field-mapping', 
  authMiddleware, 
  roleMiddleware(['admin', 'bank']), 
  dataMaskingController.getFieldMapping
);

// 根据类别获取字段
router.get('/fields/:category', 
  authMiddleware, 
  roleMiddleware(['admin', 'bank']), 
  dataMaskingController.getFieldsByCategory
);

module.exports = router;