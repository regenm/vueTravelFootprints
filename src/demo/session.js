import { TOKEN_KEY, USER_KEY } from '@/utils/constants'
import { currentUser, loadDb, publicUser, resetDb } from './store'

export const DEMO_TOKEN = 'demo-static-token'
export const DEMO_LOGGED_OUT_KEY = 'tf_demo_logged_out'

function safeGet(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // 浏览器禁用存储时忽略，页面仍可在内存中演示
  }
}

function safeRemove(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export function ensureDemoSession() {
  const db = loadDb()
  safeSet(TOKEN_KEY, DEMO_TOKEN)
  safeSet(USER_KEY, JSON.stringify(publicUser(currentUser(db))))
}

export function installDemoSession() {
  if (safeGet(DEMO_LOGGED_OUT_KEY) === '1') return
  ensureDemoSession()
}

export function markDemoLoggedOut() {
  safeSet(DEMO_LOGGED_OUT_KEY, '1')
}

export function clearDemoLoggedOut() {
  safeRemove(DEMO_LOGGED_OUT_KEY)
}

export function resetDemo() {
  safeRemove(DEMO_LOGGED_OUT_KEY)
  safeRemove(TOKEN_KEY)
  safeRemove(USER_KEY)
  resetDb()
  window.location.reload()
}
