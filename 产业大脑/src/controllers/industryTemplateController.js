const express = require('express');
const IndustryTemplateService = require('../services/industryTemplateService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const industryTemplateService = new IndustryTemplateService();

/**
 * @swagger
 * tags:
 *   name: IndustryTemplate
 *   description: 行业模板相关接口
 */

/**
 * @swagger
 * /api/industry-template/templates: 
 *   get:
 *     summary: 获取行业模板列表
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/templates', authMiddleware, async (req, res) => {
  try {
    const templates = await industryTemplateService.getIndustryTemplates();
    res.status(200).json({ success: true, data: templates });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/templates/{templateId}: 
 *   get:
 *     summary: 获取特定行业模板详情
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: templateId
 *         in: path
 *         required: true
 *         description: 模板ID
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
router.get('/templates/:templateId', authMiddleware, async (req, res) => {
  try {
    const { templateId } = req.params;
    const template = await industryTemplateService.getIndustryTemplate(templateId);
    res.status(200).json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/templates: 
 *   post:
 *     summary: 添加行业模板
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id: 
 *                 type: string
 *                 description: 模板ID
 *               name: 
 *                 type: string
 *                 description: 模板名称
 *               description: 
 *                 type: string
 *                 description: 模板描述
 *               industry: 
 *                 type: string
 *                 description: 适用行业
 *               features: 
 *                 type: array
 *                 items:
 *                   type: object
 *                 description: 功能列表
 *               dashboards: 
 *                 type: array
 *                 items:
 *                   type: object
 *                 description: 大屏列表
 *               protocols: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 支持的协议列表
 *               dataModels: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 数据模型列表
 *     responses:
 *       200: 
 *         description: 添加成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/templates', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const template = req.body;
    const result = await industryTemplateService.addIndustryTemplate(template);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/templates/{templateId}: 
 *   put:
 *     summary: 更新行业模板
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: templateId
 *         in: path
 *         required: true
 *         description: 模板ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: 
 *                 type: string
 *                 description: 模板名称
 *               description: 
 *                 type: string
 *                 description: 模板描述
 *               features: 
 *                 type: array
 *                 items:
 *                   type: object
 *                 description: 功能列表
 *               dashboards: 
 *                 type: array
 *                 items:
 *                   type: object
 *                 description: 大屏列表
 *               protocols: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 支持的协议列表
 *               dataModels: 
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: 数据模型列表
 *     responses:
 *       200: 
 *         description: 更新成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.put('/templates/:templateId', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { templateId } = req.params;
    const updates = req.body;
    const result = await industryTemplateService.updateIndustryTemplate(templateId, updates);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/templates/{templateId}: 
 *   delete:
 *     summary: 删除行业模板
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: templateId
 *         in: path
 *         required: true
 *         description: 模板ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 删除成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.delete('/templates/:templateId', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { templateId } = req.params;
    const result = await industryTemplateService.deleteIndustryTemplate(templateId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/apply: 
 *   post:
 *     summary: 应用行业模板到项目
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               projectId: 
 *                 type: string
 *                 description: 项目ID
 *               templateId: 
 *                 type: string
 *                 description: 模板ID
 *               customizations: 
 *                 type: object
 *                 description: 自定义配置
 *     responses:
 *       200: 
 *         description: 应用成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/apply', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { projectId, templateId, customizations } = req.body;
    const result = await industryTemplateService.applyTemplateToProject(projectId, templateId, customizations);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/applied/{projectId}: 
 *   get:
 *     summary: 获取项目应用的模板
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: projectId
 *         in: path
 *         required: true
 *         description: 项目ID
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
router.get('/applied/:projectId', authMiddleware, async (req, res) => {
  try {
    const { projectId } = req.params;
    const templates = await industryTemplateService.getAppliedTemplatesByProject(projectId);
    res.status(200).json({ success: true, data: templates });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/custom-template: 
 *   post:
 *     summary: 创建自定义模板
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               baseTemplateId: 
 *                 type: string
 *                 description: 基础模板ID
 *               customizations: 
 *                 type: object
 *                 description: 自定义配置
 *     responses:
 *       200: 
 *         description: 创建成功
 *       400: 
 *         description: 参数错误
 *       401: 
 *         description: 未授权
 */
router.post('/custom-template', authMiddleware, async (req, res) => {
  try {
    const { baseTemplateId, customizations } = req.body;
    const template = await industryTemplateService.createCustomTemplate(baseTemplateId, customizations);
    res.status(200).json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/industry-template/industries: 
 *   get:
 *     summary: 获取支持的行业列表
 *     tags: [IndustryTemplate]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/industries', authMiddleware, async (req, res) => {
  try {
    const industries = await industryTemplateService.getSupportedIndustries();
    res.status(200).json({ success: true, data: industries });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
