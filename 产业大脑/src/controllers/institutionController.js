const express = require('express');
const institutionService = require('../services/institutionService');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Institution
 *   description: 机构入驻相关接口
 */

/**
 * @swagger
 * /api/institution/apply: 
 *   post:
 *     summary: 提交机构入驻申请
 *     tags: [Institution]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type: 
 *                 type: string
 *                 description: 机构类型（bank/logistics/enterprise/government）
 *               name: 
 *                 type: string
 *                 description: 机构名称
 *               contactPerson: 
 *                 type: string
 *                 description: 联系人
 *               contactPhone: 
 *                 type: string
 *                 description: 联系电话
 *               contactEmail: 
 *                 type: string
 *                 description: 联系邮箱
 *               address: 
 *                 type: string
 *                 description: 机构地址
 *               businessLicense: 
 *                 type: string
 *                 description: 营业执照（base64编码或文件URL）
 *               serviceScope: 
 *                 type: string
 *                 description: 服务范围
 *               description: 
 *                 type: string
 *                 description: 机构简介
 *     responses:
 *       200: 
 *         description: 申请提交成功
 *       400: 
 *         description: 参数错误
 */
router.post('/apply', async (req, res) => {
  try {
    const { type, name, contactPerson, contactPhone, contactEmail, address, businessLicense, serviceScope, description } = req.body;
    const result = await institutionService.submitApplication({
      type,
      name,
      contactPerson,
      contactPhone,
      contactEmail,
      address,
      businessLicense,
      serviceScope,
      description
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/institution/list: 
 *   get:
 *     summary: 获取机构列表
 *     tags: [Institution]
 *     parameters:
 *       - name: type
 *         in: query
 *         description: 机构类型
 *         schema:
 *           type: string
 *       - name: status
 *         in: query
 *         description: 机构状态（pending/approved/rejected）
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
router.get('/list', async (req, res) => {
  try {
    const { type, status, page = 1, pageSize = 10 } = req.query;
    const result = await institutionService.getInstitutionList({
      type,
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/institution/details/{id}: 
 *   get:
 *     summary: 获取机构详情
 *     tags: [Institution]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: 机构ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/details/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await institutionService.getInstitutionDetails(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/institution/applications: 
 *   get:
 *     summary: 获取入驻申请列表（管理员）
 *     tags: [Institution]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
 *         in: query
 *         description: 申请状态（pending/approved/rejected）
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
router.get('/applications', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { status, page = 1, pageSize = 10 } = req.query;
    const result = await institutionService.getApplications({
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/institution/application/{id}: 
 *   get:
 *     summary: 获取入驻申请详情（管理员）
 *     tags: [Institution]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: 申请ID
 *         schema:
 *           type: string
 *     responses:
 *       200: 
 *         description: 获取成功
 *       401: 
 *         description: 未授权
 */
router.get('/application/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await institutionService.getApplicationDetails(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/institution/application/{id}/approve: 
 *   post:
 *     summary: 审批入驻申请（管理员）
 *     tags: [Institution]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: 申请ID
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
 *                 type: string
 *                 description: 审批状态（approved/rejected）
 *               comment: 
 *                 type: string
 *                 description: 审批意见
 *     responses:
 *       200: 
 *         description: 审批成功
 *       401: 
 *         description: 未授权
 */
router.post('/application/:id/approve', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;
    const result = await institutionService.approveApplication({
      applicationId: id,
      status,
      comment,
      approvedBy: req.user.id
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * @swagger
 * /api/institution/cooperation-cases: 
 *   get:
 *     summary: 获取合作案例列表
 *     tags: [Institution]
 *     parameters:
 *       - name: institutionId
 *         in: query
 *         description: 机构ID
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
 */
router.get('/cooperation-cases', async (req, res) => {
  try {
    const { institutionId, page = 1, pageSize = 10 } = req.query;
    const result = await institutionService.getCooperationCases({
      institutionId,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
