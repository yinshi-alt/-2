const express = require('express');
const EdgeCloudService = require('../services/edgeCloudService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const edgeCloudService = new EdgeCloudService();

/**
 * @swagger
 * tags:
 *   name: EdgeCloud
 *   description: 边缘云协同相关接口
 */

/**
 * @swagger
 * /api/edge-cloud/device/register: 
 *   post:
 *     summary: 注册边缘设备
 *     tags: [EdgeCloud]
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
 *               deviceInfo: 
 *                 type: object
 *                 description: 设备信息
 *     responses:
 *       200: 
 *         description: 注册成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/register', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { deviceId, deviceInfo } = req.body;
    const result = await edgeCloudService.registerEdgeDevice(deviceId, deviceInfo);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/device/{deviceId}/unregister: 
 *   post:
 *     summary: 注销边缘设备
 *     tags: [EdgeCloud]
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
 *         description: 注销成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/:deviceId/unregister', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { deviceId } = req.params;
    const result = await edgeCloudService.unregisterEdgeDevice(deviceId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/devices: 
 *   get:
 *     summary: 获取边缘设备列表
 *     tags: [EdgeCloud]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/devices', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const devices = await edgeCloudService.getAllEdgeDevices();
    res.status(200).json({ success: true, data: devices });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/device/{deviceId}: 
 *   get:
 *     summary: 获取边缘设备详情
 *     tags: [EdgeCloud]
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
router.get('/device/:deviceId', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { deviceId } = req.params;
    const device = await edgeCloudService.getEdgeDeviceDetail(deviceId);
    res.status(200).json({ success: true, data: device });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/device/{deviceId}/status: 
 *   post:
 *     summary: 更新边缘设备状态
 *     tags: [EdgeCloud]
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
 *               status: 
 *                 type: object
 *                 description: 设备状态
 *     responses:
 *       200: 
 *         description: 更新成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/:deviceId/status', authMiddleware, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { status } = req.body;
    const result = await edgeCloudService.updateEdgeDeviceStatus(deviceId, status);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/device/{deviceId}/heartbeat: 
 *   post:
 *     summary: 发送心跳包
 *     tags: [EdgeCloud]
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
 *         description: 发送成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/device/:deviceId/heartbeat', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const result = await edgeCloudService.sendHeartbeat(deviceId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/sync-task/create: 
 *   post:
 *     summary: 创建数据同步任务
 *     tags: [EdgeCloud]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               taskId: 
 *                 type: string
 *                 description: 任务ID
 *               taskConfig: 
 *                 type: object
 *                 description: 任务配置
 *     responses:
 *       200: 
 *         description: 创建成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/sync-task/create', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { taskId, taskConfig } = req.body;
    const result = await edgeCloudService.createSyncTask(taskId, taskConfig);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/sync-task/{taskId}/status: 
 *   get:
 *     summary: 获取数据同步任务状态
 *     tags: [EdgeCloud]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: taskId
 *         in: path
 *         required: true
 *         description: 任务ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/sync-task/:taskId/status', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { taskId } = req.params;
    const status = await edgeCloudService.getSyncTaskStatus(taskId);
    res.status(200).json({ success: true, data: status });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/sync-tasks: 
 *   get:
 *     summary: 获取所有数据同步任务
 *     tags: [EdgeCloud]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/sync-tasks', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const tasks = await edgeCloudService.getAllSyncTasks();
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/edge-task/create: 
 *   post:
 *     summary: 创建边缘计算任务
 *     tags: [EdgeCloud]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               taskId: 
 *                 type: string
 *                 description: 任务ID
 *               taskConfig: 
 *                 type: object
 *                 description: 任务配置
 *     responses:
 *       200: 
 *         description: 创建成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/edge-task/create', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { taskId, taskConfig } = req.body;
    const result = await edgeCloudService.createEdgeTask(taskId, taskConfig);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/edge-task/{taskId}/status: 
 *   get:
 *     summary: 获取边缘计算任务状态
 *     tags: [EdgeCloud]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: taskId
 *         in: path
 *         required: true
 *         description: 任务ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/edge-task/:taskId/status', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { taskId } = req.params;
    const status = await edgeCloudService.getEdgeTaskStatus(taskId);
    res.status(200).json({ success: true, data: status });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/edge-cloud/edge-tasks: 
 *   get:
 *     summary: 获取所有边缘计算任务
 *     tags: [EdgeCloud]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/edge-tasks', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const tasks = await edgeCloudService.getAllEdgeTasks();
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
