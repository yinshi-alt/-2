const express = require('express');
const ThirdPartyService = require('../services/thirdPartyService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const thirdPartyService = new ThirdPartyService();

/**
 * @swagger
 * tags:
 *   name: ThirdParty
 *   description: 第三方数据对接相关接口
 */

/**
 * @swagger
 * /api/third-party/connect: 
 *   post:
 *     summary: 连接第三方数据源
 *     tags: [ThirdParty]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dataSource: 
 *                 type: string
 *                 description: 数据源类型（logistics/tax/industry/enterprise）
 *               config: 
 *                 type: object
 *                 description: 数据源配置信息
 *     responses:
 *       200: 
 *         description: 连接成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/connect', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { dataSource, config } = req.body;
    const result = await thirdPartyService.connectDataSource(dataSource, config);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/third-party/fetch-data: 
 *   post:
 *     summary: 从第三方数据源获取数据
 *     tags: [ThirdParty]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dataSource: 
 *                 type: string
 *                 description: 数据源类型（logistics/tax/industry/enterprise）
 *               dataType: 
 *                 type: string
 *                 description: 数据类型
 *               params: 
 *                 type: object
 *                 description: 查询参数
 *     responses:
 *       200: 
 *         description: 获取数据成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/fetch-data', authMiddleware, async (req, res) => {
  try {
    const { dataSource, dataType, params } = req.body;
    const result = await thirdPartyService.fetchData(dataSource, dataType, params);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/third-party/sync-data: 
 *   post:
 *     summary: 同步第三方数据到本地
 *     tags: [ThirdParty]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dataSource: 
 *                 type: string
 *                 description: 数据源类型（logistics/tax/industry/enterprise）
 *               dataType: 
 *                 type: string
 *                 description: 数据类型
 *               syncRange: 
 *                 type: object
 *                 description: 同步范围（开始时间和结束时间）
 *     responses:
 *       200: 
 *         description: 同步成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/sync-data', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { dataSource, dataType, syncRange } = req.body;
    const result = await thirdPartyService.syncData(dataSource, dataType, syncRange);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/third-party/data-auth: 
 *   post:
 *     summary: 签署数据授权协议
 *     tags: [ThirdParty]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               enterpriseId: 
 *                 type: string
 *                 description: 企业ID
 *               dataSources: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 授权的数据源列表
 *               duration: 
 *                 type: number
 *                 description: 授权期限（天）
 *     responses:
 *       200: 
 *         description: 签署成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/data-auth', authMiddleware, async (req, res) => {
  try {
    const { enterpriseId, dataSources, duration } = req.body;
    const result = await thirdPartyService.signDataAuthorization(enterpriseId, dataSources, duration);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/third-party/data-auth/{authId}: 
 *   get:
 *     summary: 查询数据授权协议
 *     tags: [ThirdParty]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: authId
 *         in: path
 *         required: true
 *         description: 授权协议ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 查询成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.get('/data-auth/:authId', authMiddleware, async (req, res) => {
  try {
    const { authId } = req.params;
    const result = await thirdPartyService.getDataAuthorization(authId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/third-party/verify-data: 
 *   post:
 *     summary: 验证第三方数据真实性
 *     tags: [ThirdParty]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dataSource: 
 *                 type: string
 *                 description: 数据源类型（logistics/tax/industry/enterprise）
 *               dataType: 
 *                 type: string
 *                 description: 数据类型
 *               dataId: 
 *                 type: string
 *                 description: 数据ID
 *     responses:
 *       200: 
 *         description: 验证成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/verify-data', authMiddleware, async (req, res) => {
  try {
    const { dataSource, dataType, dataId } = req.body;
    const result = await thirdPartyService.verifyData(dataSource, dataType, dataId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/third-party/data-sources: 
 *   get:
 *     summary: 获取支持的数据源列表
 *     tags: [ThirdParty]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 查询成功
 *       401: 
 *         description: 未授权
 */
router.get('/data-sources', authMiddleware, async (req, res) => {
  try {
    const result = await thirdPartyService.getSupportedDataSources();
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;