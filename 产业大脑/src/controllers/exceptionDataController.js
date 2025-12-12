const express = require('express');
const exceptionDataService = require('../services/exceptionDataService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: ExceptionData
 *   description: 异常数据处理相关接口
 */

/**
 * @swagger
 * /api/exception-data/list: 
 *   get:
 *     summary: 获取异常数据列表
 *     tags: [ExceptionData]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
 *         in: query
 *         description: 异常状态（pending/processing/resolved/rejected）
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         description: 页码
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: pageSize
 *         in: query
 *         description: 每页数量
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/list', authMiddleware, roleMiddleware(['admin', 'bank', 'core-enterprise']), async (req, res) => {
  try {
    const { status, page = 1, pageSize = 10 } = req.query;
    const result = await exceptionDataService.getExceptionDataList({
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      userId: req.user.id
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/exception-data/detail/{id}: 
 *   get:
 *     summary: 获取异常数据详情
 *     tags: [ExceptionData]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: 异常数据ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/detail/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await exceptionDataService.getExceptionDataDetail(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/exception-data/report: 
 *   post:
 *     summary: 报告异常数据
 *     tags: [ExceptionData]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dataId: 
 *                 type: string
 *                 description: 数据ID
 *               dataType: 
 *                 type: string
 *                 description: 数据类型
 *               reason: 
 *                 type: string
 *                 description: 异常原因
 *               details: 
 *                 type: object
 *                 description: 异常详情
 *     responses:
 *       200: 
 *         description: 报告成功
 *       401: 
 *         description: 未授权
 */
router.post('/report', authMiddleware, async (req, res) => {
  try {
    const { dataId, dataType, reason, details } = req.body;
    const result = await exceptionDataService.reportExceptionData({
      dataId,
      dataType,
      reason,
      details,
      reportedBy: req.user.id
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/exception-data/review: 
 *   post:
 *     summary: 人工复核异常数据
 *     tags: [ExceptionData]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               exceptionId: 
 *                 type: string
 *                 description: 异常数据ID
 *               reviewResult: 
 *                 type: string
 *                 description: 复核结果（resolved/rejected）
 *               reviewComments: 
 *                 type: string
 *                 description: 复核意见
 *               resolutionDetails: 
 *                 type: object
 *                 description: 解决详情
 *     responses:
 *       200: 
 *         description: 复核成功
 *       401: 
 *         description: 未授权
 */
router.post('/review', authMiddleware, roleMiddleware(['admin', 'bank']), async (req, res) => {
  try {
    const { exceptionId, reviewResult, reviewComments, resolutionDetails } = req.body;
    const result = await exceptionDataService.reviewExceptionData({
      exceptionId,
      reviewResult,
      reviewComments,
      resolutionDetails,
      reviewedBy: req.user.id
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/exception-data/correction-apply: 
 *   post:
 *     summary: 提交数据纠错申请
 *     tags: [ExceptionData]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dataId: 
 *                 type: string
 *                 description: 数据ID
 *               dataType: 
 *                 type: string
 *                 description: 数据类型
 *               currentValue: 
 *                 type: object
 *                 description: 当前值
 *               correctedValue: 
 *                 type: object
 *                 description: 纠错后的值
 *               reason: 
 *                 type: string
 *                 description: 纠错原因
 *     responses:
 *       200: 
 *         description: 申请成功
 *       401: 
 *         description: 未授权
 */
router.post('/correction-apply', authMiddleware, roleMiddleware(['enterprise']), async (req, res) => {
  try {
    const { dataId, dataType, currentValue, correctedValue, reason } = req.body;
    const result = await exceptionDataService.applyDataCorrection({
      dataId,
      dataType,
      currentValue,
      correctedValue,
      reason,
      appliedBy: req.user.id
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/exception-data/correction-approve: 
 *   post:
 *     summary: 审批数据纠错申请
 *     tags: [ExceptionData]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               correctionId: 
 *                 type: string
 *                 description: 纠错申请ID
 *               approvalResult: 
 *                 type: string
 *                 description: 审批结果（approved/rejected）
 *               approvalComments: 
 *                 type: string
 *                 description: 审批意见
 *     responses:
 *       200: 
 *         description: 审批成功
 *       401: 
 *         description: 未授权
 */
router.post('/correction-approve', authMiddleware, roleMiddleware(['admin', 'core-enterprise', 'bank']), async (req, res) => {
  try {
    const { correctionId, approvalResult, approvalComments } = req.body;
    const result = await exceptionDataService.approveDataCorrection({
      correctionId,
      approvalResult,
      approvalComments,
      approvedBy: req.user.id
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/exception-data/correction-list: 
 *   get:
 *     summary: 获取数据纠错申请列表
 *     tags: [ExceptionData]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
 *         in: query
 *         description: 纠错状态（pending/approved/rejected）
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         description: 页码
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: pageSize
 *         in: query
 *         description: 每页数量
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/correction-list', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, pageSize = 10 } = req.query;
    const result = await exceptionDataService.getCorrectionApplications({
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      userId: req.user.id
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
