// API配置文件
// 根据环境自动选择API基础URL

const getApiBaseUrl = () => {
  // 检查是否在生产环境（Vercel部署）
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    // 生产环境使用相对路径，由Vercel代理处理
    return '';
  }
  // 开发环境使用代理
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

// API端点配置
export const API_ENDPOINTS = {
  // 认证相关
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    LOGOUT: `${API_BASE_URL}/auth/logout`,
    REGISTER: `${API_BASE_URL}/auth/register`,
    REFRESH: `${API_BASE_URL}/auth/refresh`
  },
  
  // 企业相关
  ENTERPRISE: {
    LIST: `${API_BASE_URL}/data/enterprise`,
    DETAIL: (id) => `${API_BASE_URL}/data/enterprise/${id}`,
    UPLOAD: `${API_BASE_URL}/upload/enterprise`,
    UPDATE: (id) => `${API_BASE_URL}/data/enterprise/${id}`,
    DELETE: (id) => `${API_BASE_URL}/data/enterprise/${id}`
  },
  
  // 银行相关
  BANK: {
    LIST: `${API_BASE_URL}/data/bank`,
    VERIFY: `${API_BASE_URL}/bank/verify`,
    APPROVE: (id) => `${API_BASE_URL}/bank/approve/${id}`,
    REJECT: (id) => `${API_BASE_URL}/bank/reject/${id}`
  },
  
  // 核心企业相关
  CORE_ENTERPRISE: {
    LIST: `${API_BASE_URL}/data/core-enterprise`,
    CONTRACT: `${API_BASE_URL}/contract/trigger`,
    RECORDS: `${API_BASE_URL}/contract/records`,
    RULES: `${API_BASE_URL}/rules/config`
  },
  
  // 管理员相关
  ADMIN: {
    USERS: `${API_BASE_URL}/admin/users`,
    DATA_SOURCES: `${API_BASE_URL}/admin/data-sources`,
    INSTITUTIONS: `${API_BASE_URL}/admin/institutions`,
    SYSTEM_SETTINGS: `${API_BASE_URL}/admin/settings`
  },
  
  // 反馈系统
  FEEDBACK: {
    SUBMIT: `${API_BASE_URL}/feedback`,
    LIST: `${API_BASE_URL}/feedback`,
    REPLY: (id) => `${API_BASE_URL}/feedback/${id}/reply`,
    UPDATE_STATUS: (id) => `${API_BASE_URL}/feedback/${id}/status`,
    STATS: `${API_BASE_URL}/feedback/stats/overview`
  },
  
  // 数据看板
  DASHBOARD: {
    OVERVIEW: `${API_BASE_URL}/dashboard/overview`,
    RISK: `${API_BASE_URL}/dashboard/risk`,
    CASES: `${API_BASE_URL}/dashboard/cases`,
    REAL_TIME: `${API_BASE_URL}/dashboard/realtime`
  },
  
  // 缓存管理
  CACHE: {
    CLEAR: (pattern) => `${API_BASE_URL}/cache/clear/${pattern}`,
    STATS: `${API_BASE_URL}/cache/stats`,
    CONFIG: `${API_BASE_URL}/cache/config`
  },
  
  // 数据脱敏
  MASKING: {
    CONFIG: `${API_BASE_URL}/masking/config`,
    RULES: `${API_BASE_URL}/masking/rules`,
    APPLY: `${API_BASE_URL}/masking/apply`
  }
};

export default API_BASE_URL;