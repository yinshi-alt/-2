const express = require('express');
const VisualizationService = require('../services/visualizationService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const visualizationService = new VisualizationService();

/**
 * @swagger
 * tags:
 *   name: Visualization
 *   description: 可视化大屏相关接口
 */

/**
 * @swagger
 * /api/visualization/real-time/{dashboardId}: 
 *   get:
 *     summary: 获取实时数据
 *     tags: [Visualization]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: dashboardId
 *         in: path
 *         required: true
 *         description: 大屏ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.get('/real-time/:dashboardId', authMiddleware, async (req, res) => {
  try {
    const { dashboardId } = req.params;
    const data = await visualizationService.getRealTimeData(dashboardId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/visualization/history-trend: 
 *   get:
 *     summary: 获取历史趋势数据
 *     tags: [Visualization]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: dashboardId
 *         in: query
 *         required: true
 *         description: 大屏ID
 *         schema:
 *           type: string
 *       - name: metric
 *         in: query
 *         required: true
 *         description: 指标名称
 *         schema:
 *           type: string
 *       - name: startTime
 *         in: query
 *         required: true
 *         description: 开始时间
 *         schema:
 *           type: string
 *       - name: endTime
 *         in: query
 *         required: true
 *         description: 结束时间
 *         schema:
 *           type: string
 *       - name: interval
 *         in: query
 *         description: 时间间隔（minute/hour/day/week/month）
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.get('/history-trend', authMiddleware, async (req, res) => {
  try {
    const { dashboardId, metric, startTime, endTime, interval = 'hour' } = req.query;
    const data = await visualizationService.getHistoryTrendData(dashboardId, metric, startTime, endTime, interval);
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/visualization/statistics: 
 *   post:
 *     summary: 获取统计数据
 *     tags: [Visualization]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dashboardId: 
 *                 type: string
 *                 description: 大屏ID
 *               metrics: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 指标列表
 *     responses:
 *       200: 
 *         description: 获取成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/statistics', authMiddleware, async (req, res) => {
  try {
    const { dashboardId, metrics } = req.body;
    const data = await visualizationService.getStatisticsData(dashboardId, metrics);
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/visualization/refresh/{dashboardId}: 
 *   post:
 *     summary: 刷新实时数据
 *     tags: [Visualization]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: dashboardId
 *         in: path
 *         required: true
 *         description: 大屏ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 刷新成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/refresh/:dashboardId', authMiddleware, async (req, res) => {
  try {
    const { dashboardId } = req.params;
    const data = await visualizationService.refreshRealTimeData(dashboardId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/visualization/dashboard-config/{dashboardId}: 
 *   get:
 *     summary: 获取大屏配置
 *     tags: [Visualization]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: dashboardId
 *         in: path
 *         required: true
 *         description: 大屏ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.get('/dashboard-config/:dashboardId', authMiddleware, async (req, res) => {
  try {
    const { dashboardId } = req.params;
    const data = await visualizationService.getDashboardConfig(dashboardId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
