export const isDemo = import.meta.env.MODE === 'demo' || import.meta.env.VITE_DEMO === 'true'

export function apiBaseURL() {
  // 静态演示没有后端，所有请求由 src/demo/adapter.js 在浏览器内模拟
  if (isDemo) return ''
  const v = import.meta.env.VITE_API_BASE_URL
  // 未配置时走相对路径：单进程同源部署下任意域名/端口均可访问
  if (v === undefined) return ''
  return String(v).replace(/\/$/, '')
}
