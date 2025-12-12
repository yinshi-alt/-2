// API请求工具函数
import axios from 'axios';
import { message } from 'antd';

// 创建axios实例
const apiRequest = axios.create({
  timeout: 30000, // 30秒超时
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
apiRequest.interceptors.request.use(
  (config) => {
    // 添加认证token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 添加请求时间戳，防止缓存
    config.url = `${config.url}${config.url.includes('?') ? '&' : '?'}_t=${Date.now()}`;
    
    // 开发环境下打印请求信息
    if (process.env.NODE_ENV === 'development') {
      console.log('API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        data: config.data,
        params: config.params
      });
    }
    
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
apiRequest.interceptors.response.use(
  (response) => {
    // 开发环境下打印响应信息
    if (process.env.NODE_ENV === 'development') {
      console.log('API Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data
      });
    }
    
    // 检查响应格式
    const { data } = response;
    
    // 如果是文件下载等特殊响应，直接返回
    if (response.config.responseType === 'blob' || response.config.responseType === 'arraybuffer') {
      return response;
    }
    
    // 检查业务状态码
    if (data && typeof data === 'object') {
      if (data.success === false) {
        // 业务错误
        const errorMessage = data.message || '操作失败';
        message.error(errorMessage);
        return Promise.reject(new Error(errorMessage));
      }
      
      // 返回成功数据
      return data.data || data;
    }
    
    // 直接返回原始数据
    return data;
  },
  (error) => {
    console.error('Response Error:', error);
    
    // 处理HTTP错误状态码
    if (error.response) {
      const { status, statusText, data } = error.response;
      
      switch (status) {
        case 401:
          // 未授权，清除token并跳转登录
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          message.error('登录已过期，请重新登录');
          break;
          
        case 403:
          message.error('没有权限访问此资源');
          break;
          
        case 404:
          message.error('请求的资源不存在');
          break;
          
        case 500:
          message.error('服务器内部错误，请稍后重试');
          break;
          
        default:
          const errorMessage = data?.message || statusText || '请求失败';
          message.error(errorMessage);
      }
    } else if (error.request) {
      // 网络错误
      message.error('网络连接失败，请检查网络设置');
    } else {
      // 其他错误
      message.error(error.message || '未知错误');
    }
    
    return Promise.reject(error);
  }
);

// 请求方法封装
export const request = {
  get: (url, params = {}) => {
    return apiRequest.get(url, { params });
  },
  
  post: (url, data = {}) => {
    return apiRequest.post(url, data);
  },
  
  put: (url, data = {}) => {
    return apiRequest.put(url, data);
  },
  
  patch: (url, data = {}) => {
    return apiRequest.patch(url, data);
  },
  
  delete: (url, params = {}) => {
    return apiRequest.delete(url, { params });
  },
  
  upload: (url, formData) => {
    return apiRequest.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  
  download: (url, params = {}, filename) => {
    return apiRequest.get(url, {
      params,
      responseType: 'blob'
    }).then(response => {
      // 创建下载链接
      const blob = new Blob([response.data]);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename || `download_${Date.now()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      return response;
    });
  }
};

export default apiRequest;