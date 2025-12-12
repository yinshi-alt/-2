const express = require('express');
const DataGovernanceService = require('../services/dataGovernanceService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const dataGovernanceService = new DataGovernanceService();

/**
 * @swagger
 * tags:
 *   name: DataGovernance
 *   description: 数据治理相关接口
 */

/**
 * @swagger
 * /api/data-governance/quality-rule: 
 *   post:
 *     summary: 添加数据质量规则
 *     tags: [DataGovernance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ruleId: 
 *                 type: string
 *                 description: 规则ID
 *               ruleConfig: 
 *                 type: object
 *                 description: 规则配置
 *     responses:
 *       200: 
 *         description: 添加成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/quality-rule', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { ruleId, ruleConfig } = req.body;
    const result = await dataGovernanceService.addQualityRule(ruleId, ruleConfig);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/quality-rules: 
 *   get:
 *     summary: 获取所有数据质量规则
 *     tags: [DataGovernance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/quality-rules', authMiddleware, async (req, res) => {
  try {
    const rules = await dataGovernanceService.getAllQualityRules();
    res.status(200).json({ success: true, data: rules });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/quality-check: 
 *   post:
 *     summary: 执行数据质量检查
 *     tags: [DataGovernance]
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
 *               data: 
 *                 type: object
 *                 description: 待检查的数据
 *               ruleIds: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 规则ID列表
 *     responses:
 *       200: 
 *         description: 检查成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/quality-check', authMiddleware, async (req, res) => {
  try {
    const { dataId, data, ruleIds } = req.body;
    const result = await dataGovernanceService.executeQualityCheck(dataId, data, ruleIds);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/data-clean: 
 *   post:
 *     summary: 清洗数据
 *     tags: [DataGovernance]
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
 *               data: 
 *                 type: object
 *                 description: 原始数据
 *               cleanRules: 
 *                 type: array
 *                 items:
 *                   type: object
 *                 description: 清洗规则列表
 *     responses:
 *       200: 
 *         description: 清洗成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/data-clean', authMiddleware, async (req, res) => {
  try {
    const { dataId, data, cleanRules } = req.body;
    const result = await dataGovernanceService.cleanData(dataId, data, cleanRules);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/quality-metrics/{dataId}: 
 *   get:
 *     summary: 获取数据质量指标
 *     tags: [DataGovernance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: dataId
 *         in: path
 *         required: true
 *         description: 数据ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/quality-metrics/:dataId', authMiddleware, async (req, res) => {
  try {
    const { dataId } = req.params;
    const metrics = await dataGovernanceService.getQualityMetrics(dataId);
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/data-lineage: 
 *   post:
 *     summary: 添加数据血缘关系
 *     tags: [DataGovernance]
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
 *               lineageInfo: 
 *                 type: object
 *                 description: 血缘关系信息
 *     responses:
 *       200: 
 *         description: 添加成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/data-lineage', authMiddleware, async (req, res) => {
  try {
    const { dataId, lineageInfo } = req.body;
    const result = await dataGovernanceService.addDataLineage(dataId, lineageInfo);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/data-lineage/{dataId}: 
 *   get:
 *     summary: 查询数据血缘关系
 *     tags: [DataGovernance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: dataId
 *         in: path
 *         required: true
 *         description: 数据ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/data-lineage/:dataId', authMiddleware, async (req, res) => {
  try {
    const { dataId } = req.params;
    const lineage = await dataGovernanceService.getDataLineage(dataId);
    res.status(200).json({ success: true, data: lineage });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/lifecycle-rule: 
 *   post:
 *     summary: 添加数据生命周期规则
 *     tags: [DataGovernance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ruleId: 
 *                 type: string
 *                 description: 规则ID
 *               ruleConfig: 
 *                 type: object
 *                 description: 规则配置
 *     responses:
 *       200: 
 *         description: 添加成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/lifecycle-rule', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { ruleId, ruleConfig } = req.body;
    const result = await dataGovernanceService.addLifecycleRule(ruleId, ruleConfig);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/data-governance/lifecycle-rules: 
 *   get:
 *     summary: 获取所有数据生命周期规则
 *     tags: [DataGovernance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/lifecycle-rules', authMiddleware, async (req, res) => {
  try {
    const rules = await dataGovernanceService.getAllLifecycleRules();
    res.status(200).json({ success: true, data: rules });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
