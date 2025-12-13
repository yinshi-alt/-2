const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { body, param, query } = require('express-validator');
const { authMiddleware } = require('../middleware/authMiddleware');

// 提交用户反馈 - 需要身份验证
router.post('/',
  authMiddleware,
  [
    body('type')
      .isIn(['suggestion', 'bug', 'complaint', 'other'])
      .withMessage('反馈类型无效'),
    body('title')
      .isLength({ min: 2, max: 100 })
      .withMessage('标题长度应在2-100字符之间'),
    body('content')
      .isLength({ min: 10 })
      .withMessage('反馈内容至少10个字符'),
    body('rating')
      .isFloat({ min: 1, max: 5 })
      .withMessage('评分应在1-5之间'),
    body('contact')
      .optional()
      .isLength({ max: 100 })
      .withMessage('联系方式不超过100字符')
  ],
  feedbackController.submitFeedback
);

// 获取反馈列表 - 需要管理员权限
router.get('/',
  authMiddleware,
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('页码必须是正整数'),
    query('pageSize')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('每页数量应在1-100之间'),
    query('type')
      .optional()
      .isIn(['suggestion', 'bug', 'complaint', 'other'])
      .withMessage('反馈类型无效'),
    query('status')
      .optional()
      .isIn(['pending', 'processing', 'replied', 'closed'])
      .withMessage('状态无效'),
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('开始日期格式无效'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('结束日期格式无效')
  ],
  feedbackController.getFeedbackList
);

// 获取反馈详情 - 需要管理员权限
router.get('/:id',
  authMiddleware,
  [
    param('id')
      .isLength({ min: 3 })
      .withMessage('反馈ID格式无效')
  ],
  feedbackController.getFeedbackDetail
);

// 回复反馈 - 需要管理员权限
router.post('/:id/reply',
  authMiddleware,
  [
    param('id')
      .isLength({ min: 3 })
      .withMessage('反馈ID格式无效'),
    body('content')
      .isLength({ min: 5 })
      .withMessage('回复内容至少5个字符')
  ],
  feedbackController.replyFeedback
);

// 更新反馈状态 - 需要管理员权限
router.patch('/:id/status',
  authMiddleware,
  [
    param('id')
      .isLength({ min: 3 })
      .withMessage('反馈ID格式无效'),
    body('status')
      .isIn(['pending', 'processing', 'replied', 'closed'])
      .withMessage('状态无效')
  ],
  feedbackController.updateFeedbackStatus
);

// 获取反馈统计数据 - 需要管理员权限
router.get('/stats/overview',
  authMiddleware,
  [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('开始日期格式无效'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('结束日期格式无效')
  ],
  feedbackController.getFeedbackStats
);

module.exports = router;