const express = require('express');
const IndustrialProtocolService = require('../services/industrialProtocolService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const industrialProtocolService = new IndustrialProtocolService();

/**
 * @swagger
 * tags:
 *   name: IndustrialProtocol
 *   description: 工业协议相关接口
 */

/**
 * @swagger
 * /api/industrial-protocol/protocols: 
 *   get:
 *     summary: 获取支持的工业协议列表
 *     tags: [IndustrialProtocol]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/protocols', authMiddleware, async (req, res) => {
  try {
    const protocols = await industrialProtocolService.getSupportedProtocols();
    res.status(200).json({ success: true, data: protocols });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industrial-protocol/device/connect: 
 *   post:
 *     summary: 连接工业设备
 *     tags: [IndustrialProtocol]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               deviceId: 
 *                 type: string
 *                 description: 设备ID
 *               protocol: 
 *                 type: string
 *                 description: 协议类型（opcua/modbus/mqtt）
 *               config: 
 *                 type: object
 *                 description: 设备配置信息
 *     responses:
 *       200: 
 *         description: 连接成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/connect', authMiddleware, async (req, res) => {
  try {
    const { deviceId, protocol, config } = req.body;
    const result = await industrialProtocolService.connectDevice(deviceId, protocol, config);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industrial-protocol/device/{deviceId}/disconnect: 
 *   post:
 *     summary: 断开工业设备连接
 *     tags: [IndustrialProtocol]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: deviceId
 *         in: path
 *         required: true
 *         description: 设备ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 断开成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/:deviceId/disconnect', authMiddleware, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const result = await industrialProtocolService.disconnectDevice(deviceId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industrial-protocol/device/{deviceId}/status: 
 *   get:
 *     summary: 获取设备连接状态
 *     tags: [IndustrialProtocol]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: deviceId
 *         in: path
 *         required: true
 *         description: 设备ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/device/:deviceId/status', authMiddleware, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const status = await industrialProtocolService.getDeviceStatus(deviceId);
    res.status(200).json({ success: true, data: status });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industrial-protocol/device/{deviceId}/collect: 
 *   post:
 *     summary: 从设备采集数据
 *     tags: [IndustrialProtocol]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: deviceId
 *         in: path
 *         required: true
 *         description: 设备ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tags: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 标签列表
 *     responses:
 *       200: 
 *         description: 采集成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/:deviceId/collect', authMiddleware, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { tags } = req.body;
    const result = await industrialProtocolService.collectData(deviceId, tags);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industrial-protocol/device/{deviceId}/write: 
 *   post:
 *     summary: 写入数据到设备
 *     tags: [IndustrialProtocol]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: deviceId
 *         in: path
 *         required: true
 *         description: 设备ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               data: 
 *                 type: object
 *                 description: 要写入的数据，格式：{ tag: value }
 *     responses:
 *       200: 
 *         description: 写入成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/:deviceId/write', authMiddleware, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { data } = req.body;
    const result = await industrialProtocolService.writeData(deviceId, data);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industrial-protocol/data/convert: 
 *   post:
 *     summary: 转换工业数据为统一格式
 *     tags: [IndustrialProtocol]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rawData: 
 *                 type: object
 *                 description: 原始工业数据
 *               protocol: 
 *                 type: string
 *                 description: 数据来源协议
 *     responses:
 *       200: 
 *         description: 转换成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/data/convert', authMiddleware, async (req, res) => {
  try {
    const { rawData, protocol } = req.body;
    const result = industrialProtocolService.convertToStandardFormat(rawData, protocol);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
