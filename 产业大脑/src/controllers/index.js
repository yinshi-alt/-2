const express = require('express');
const router = express.Router();

// 导入控制器
const authController = require('./authController');
const queryController = require('./queryController');
const contractController = require('./contractController');
const syncController = require('./syncController');
const uploadController = require('./uploadController');
const userController = require('./userController');
const financingController = require('./融资Controller');
const thirdPartyController = require('./thirdPartyController');
const exceptionDataController = require('./exceptionDataController');
const riskController = require('./riskController');
const institutionController = require('./institutionController');
const industrialProtocolController = require('./industrialProtocolController');
const edgeCloudController = require('./edgeCloudController');
const dataGovernanceController = require('./dataGovernanceController');
const visualizationController = require('./visualizationController');
const industryTemplateController = require('./industryTemplateController');
const securityAuditController = require('./securityAuditController');

// 导入认证中间件
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// 导入上传中间件
const { uploadMiddleware } = require('../services/uploadService');

// 认证路由
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.post('/auth/refresh', authController.refresh);

// 数据查询路由 - 需要认证
router.get('/query/purchase-order/:orderId', authMiddleware, queryController.getPurchaseOrder);
router.get('/query/logistics-voucher/:logisticsId', authMiddleware, queryController.getLogisticsVoucher);
router.get('/query/invoice/:invoiceId', authMiddleware, queryController.getInvoice);
router.get('/query/verification/:recordId', authMiddleware, queryController.verifyRecord);

// 智能合约调用路由 - 需要认证
router.post('/contract/confirm-rights', authMiddleware, roleMiddleware(['bank']), contractController.confirmRights);
router.get('/contract/financing-status/:orderId', authMiddleware, roleMiddleware(['bank', 'enterprise']), contractController.getFinancingStatus);

// 数据同步路由 - 需要认证和管理员权限
router.get('/sync/status', authMiddleware, roleMiddleware(['admin']), syncController.getSyncStatus);
router.post('/sync/trigger', authMiddleware, roleMiddleware(['admin']), syncController.triggerSync);

// 文件上传路由 - 需要认证和文件上传中间件
router.post('/upload/purchase-order', authMiddleware, uploadMiddleware, uploadController.uploadPurchaseOrder);
router.post('/upload/logistics-voucher', authMiddleware, uploadMiddleware, uploadController.uploadLogisticsVoucher);
router.post('/upload/invoice', authMiddleware, uploadMiddleware, uploadController.uploadInvoice);

// 用户管理路由
router.post('/users/register', userController.register);
router.post('/users/login', userController.login);
router.get('/users/profile', authMiddleware, userController.getProfile);
router.put('/users/profile', authMiddleware, userController.updateProfile);
router.put('/users/password', authMiddleware, userController.changePassword);
router.post('/users/verify', authMiddleware, userController.verifyIdentity);
router.get('/users', authMiddleware, roleMiddleware(['admin']), userController.getUserList);

// 融资申请路由
router.post('/financing', authMiddleware, financingController.submitApplication);
router.get('/financing/my', authMiddleware, financingController.getUserApplications);
router.get('/financing/:applicationId', authMiddleware, financingController.getApplicationById);
router.get('/financing', authMiddleware, roleMiddleware(['admin']), financingController.getAllApplications);
router.post('/financing/:applicationId/approve', authMiddleware, roleMiddleware(['admin']), financingController.approveApplication);
router.post('/financing/:applicationId/cancel', authMiddleware, financingController.cancelApplication);
router.post('/financing/:applicationId/verify-blockchain', authMiddleware, roleMiddleware(['admin']), financingController.verifyBlockchain);
router.post('/financing/:applicationId/risk-assessment', authMiddleware, roleMiddleware(['admin']), financingController.performRiskAssessment);
router.post('/financing/:applicationId/disburse', authMiddleware, roleMiddleware(['admin']), financingController.disburseFunds);

// 第三方数据对接路由
router.use('/third-party', thirdPartyController);

// 异常数据处理路由
router.use('/exception-data', exceptionDataController);

// 风险评估路由
router.post('/risk/calculate-score', authMiddleware, riskController.calculateRiskScore);
router.post('/risk/verify-consistency', authMiddleware, riskController.verifyDataConsistency);
router.get('/risk/configuration', authMiddleware, riskController.getRiskConfiguration);

// 机构入驻路由
router.use('/institution', institutionController);

// 工业协议路由
router.use('/industrial-protocol', industrialProtocolController);

// 边缘云协同路由
router.use('/edge-cloud', edgeCloudController);

// 数据治理路由
router.use('/data-governance', dataGovernanceController);

// 可视化路由
router.use('/visualization', visualizationController);

// 行业模板路由
router.use('/industry-template', industryTemplateController);

// 安全审计路由
router.use('/security-audit', securityAuditController);

module.exports = router;