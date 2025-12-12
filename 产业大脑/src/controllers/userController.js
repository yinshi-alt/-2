const userService = require('../services/userService');

// 用户注册
const register = async (req, res) => {
  try {
    const userData = {
      ...req.body,
      ip_address: req.ip
    };
    
    const result = await userService.register(userData);
    
    res.status(201).json({
      success: true,
      message: '注册成功',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 用户登录
const login = async (req, res) => {
  try {
    const credentials = {
      ...req.body,
      ip_address: req.ip
    };
    
    const result = await userService.login(credentials);
    
    res.status(200).json({
      success: true,
      message: '登录成功',
      data: result
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message
    });
  }
};

// 获取当前用户信息
const getProfile = async (req, res) => {
  try {
    const user = await userService.getUserById(req.user.id);
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 更新用户信息
const updateProfile = async (req, res) => {
  try {
    const updatedUser = await userService.updateUser(req.user.id, req.body);
    
    res.status(200).json({
      success: true,
      message: '用户信息更新成功',
      data: updatedUser
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 更改密码
const changePassword = async (req, res) => {
  try {
    const result = await userService.changePassword(req.user.id, req.body);
    
    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 身份核验（需要高权限）
const verifyIdentity = async (req, res) => {
  try {
    const result = await userService.verifyUser(req.user.id, req.body.targetUserId, req.body.status, req.body.notes);
    
    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 获取用户列表（需要高权限）
const getUserList = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const filters = {
      company_type: req.query.company_type,
      status: req.query.status,
      keyword: req.query.keyword
    };
    
    const result = await userService.getUserList(page, limit, filters);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  verifyIdentity,
  getUserList
};