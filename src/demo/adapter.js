import { wgs84ToGcj02 } from '@/utils/coords'
import { DEMO_PLACES } from './seed'
import { clearDemoLoggedOut } from './session'
import {
  attachAuthor,
  currentUser,
  loadDb,
  publicUser,
  saveDb,
  shareSummary,
  shareView
} from './store'

const wait = (ms = 70) => new Promise((resolve) => setTimeout(resolve, ms))
const ok = (data) => ({ success: true, data })
const fail = (message) => ({ success: false, message })
const nowIso = () => new Date().toISOString()
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

function splitUrl(config) {
  const raw = String(config.url || '')
  const mark = raw.indexOf('?')
  return {
    path: mark >= 0 ? raw.slice(0, mark) : raw,
    query: new URLSearchParams(mark >= 0 ? raw.slice(mark + 1) : '')
  }
}

function parseBody(config) {
  const data = config.data
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

function ownMarkers(db) {
  return db.markers.filter((m) => m.userId === db.currentUserId)
}

function findShare(db, id) {
  return db.shares.find((s) => s.id === id) || null
}

function markerAccessible(db, marker) {
  if (!marker) return false
  if (marker.userId === db.currentUserId) return true
  return db.shares.some((s) => s.markerIds.includes(marker.id))
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.readAsDataURL(file)
  })
}

async function handleUpload(config) {
  const data = config.data
  if (!(data instanceof FormData)) return fail('请选择图片文件')
  const file = data.get('file')
  if (!file || typeof file === 'string') return fail('请选择图片文件')
  if (!String(file.type || '').startsWith('image/')) return fail('只支持图片文件')
  if (file.size > 6 * 1024 * 1024) return fail('演示模式单张图片请小于 6MB')

  const url = await readFileAsDataUrl(file)
  if (!url || url.length > 2_200_000) {
    return fail('图片压缩后仍然太大，请换一张小一点的图片')
  }
  return { success: true, url }
}

function placesFromQuery(query) {
  const q = String(query.get('q') || '').trim().toLowerCase()
  const list = DEMO_PLACES.filter((p) => {
    if (!q) return true
    return `${p.name} ${p.address}`.toLowerCase().includes(q)
  })
  return list.map((p) => {
    const [lng, lat] = wgs84ToGcj02(p.lng, p.lat)
    return {
      value: `${p.name} · ${p.address}`,
      name: p.name,
      address: p.address,
      lng,
      lat
    }
  })
}

function route(db, method, path, query, config) {
  // ---------- auth ----------
  if (method === 'post' && path === '/api/auth/login') {
    clearDemoLoggedOut()
    const user = publicUser(currentUser(db))
    return ok({ token: 'demo-static-token', user })
  }

  if (path === '/api/auth/me') {
    if (method === 'get') return ok(publicUser(currentUser(db)))
    if (method === 'put') {
      const body = parseBody(config)
      const user = currentUser(db)
      if (typeof body.displayName === 'string') {
        user.displayName = body.displayName.trim() || user.username
      }
      if (typeof body.avatar === 'string') user.avatar = body.avatar
      user.updatedAt = nowIso()
      saveDb(db)
      return ok(publicUser(user))
    }
  }

  if (method === 'put' && path === '/api/auth/password') {
    return ok(null)
  }

  if (method === 'get' && path === '/api/admin/users') {
    return ok(db.users.map((u) => publicUser(u)))
  }

  if (method === 'post' && path === '/api/admin/users') {
    const body = parseBody(config)
    if (!body.username) return fail('请填写用户名')
    const user = {
      id: `user-${uid()}`,
      username: body.username,
      email: body.email || '',
      displayName: body.displayName || body.username,
      avatar: '',
      role: body.role === 'admin' ? 'admin' : 'user',
      createdAt: nowIso(),
      updatedAt: nowIso()
    }
    db.users.push(user)
    saveDb(db)
    return ok(publicUser(user))
  }

  if (method === 'get' && path === '/api/admin/export') {
    return fail('静态演示模式不提供备份导出')
  }

  // ---------- places ----------
  if (method === 'get' && path === '/api/places') {
    return ok(placesFromQuery(query))
  }

  // ---------- markers ----------
  if (method === 'get' && path === '/api/markers') {
    return ok(ownMarkers(db).map((m) => attachAuthor(db, m)))
  }

  if (method === 'get' && path === '/api/markers/search') {
    const keyword = String(query.get('keyword') || '').trim().toLowerCase()
    const category = String(query.get('category') || '')
    const startDate = String(query.get('startDate') || '')
    const endDate = String(query.get('endDate') || '')
    const list = ownMarkers(db).filter((m) => {
      if (category && m.category !== category) return false
      if (startDate && String(m.visitDate || '') < startDate) return false
      if (endDate && String(m.visitDate || '') > endDate) return false
      if (!keyword) return true
      return [m.name, m.notes, m.address, m.category].some((v) =>
        String(v || '').toLowerCase().includes(keyword)
      )
    })
    return ok(list.map((m) => attachAuthor(db, m)))
  }

  if (method === 'post' && path === '/api/markers') {
    const body = parseBody(config)
    if (!body.name || !body.longitude || !body.latitude) return fail('名称或坐标不能为空')
    const marker = {
      id: `m-${uid()}`,
      userId: db.currentUserId,
      name: String(body.name),
      longitude: String(body.longitude),
      latitude: String(body.latitude),
      address: String(body.address || ''),
      photos: Array.isArray(body.photos) ? body.photos : [],
      category: String(body.category || ''),
      notes: String(body.notes || ''),
      visitDate: String(body.visitDate || ''),
      provinceCode: '',
      cityCode: '',
      provinceName: '',
      cityName: '',
      districtCode: '',
      districtName: '',
      tripId: String(body.tripId || ''),
      isPublic: true,
      createdAt: nowIso(),
      updatedAt: nowIso()
    }
    db.markers.unshift(marker)
    if (body.shareId) {
      const share = findShare(db, body.shareId)
      if (share && !share.readonly) share.markerIds.push(marker.id)
    }
    saveDb(db)
    return ok(attachAuthor(db, marker))
  }

  const markerMatch = path.match(/^\/api\/markers\/([^/]+)$/)
  if (markerMatch) {
    const marker = db.markers.find((m) => m.id === markerMatch[1])
    if (!marker || !markerAccessible(db, marker)) return fail('足迹不存在')
    if (method === 'get') return ok(attachAuthor(db, marker))
    if (method === 'put') {
      if (marker.userId !== db.currentUserId) return fail('只能编辑自己的足迹')
      const body = parseBody(config)
      const fields = [
        'name',
        'longitude',
        'latitude',
        'address',
        'category',
        'notes',
        'visitDate',
        'tripId'
      ]
      for (const key of fields) {
        if (body[key] !== undefined) marker[key] = String(body[key] ?? '')
      }
      if (Array.isArray(body.photos)) marker.photos = body.photos
      marker.updatedAt = nowIso()
      saveDb(db)
      return ok(attachAuthor(db, marker))
    }
    if (method === 'delete') {
      if (marker.userId !== db.currentUserId) return fail('只能删除自己的足迹')
      db.markers = db.markers.filter((m) => m.id !== marker.id)
      db.shares.forEach((s) => {
        s.markerIds = s.markerIds.filter((id) => id !== marker.id)
      })
      saveDb(db)
      return ok({ id: marker.id })
    }
  }

  // ---------- upload ----------
  if (method === 'post' && path === '/api/upload') {
    return handleUpload(config)
  }

  // ---------- trips ----------
  if (method === 'get' && path === '/api/trips') {
    return ok(db.trips.filter((t) => t.userId === db.currentUserId))
  }

  if (method === 'post' && path === '/api/trips') {
    const body = parseBody(config)
    if (!body.name) return fail('行程名称不能为空')
    const trip = {
      id: `trip-${uid()}`,
      userId: db.currentUserId,
      name: String(body.name),
      startDate: String(body.startDate || ''),
      endDate: String(body.endDate || ''),
      notes: String(body.notes || ''),
      createdAt: nowIso()
    }
    db.trips.unshift(trip)
    saveDb(db)
    return ok(trip)
  }

  const tripMatch = path.match(/^\/api\/trips\/([^/]+)$/)
  if (tripMatch) {
    const trip = db.trips.find((t) => t.id === tripMatch[1] && t.userId === db.currentUserId)
    if (!trip) return fail('行程不存在')
    if (method === 'put') {
      const body = parseBody(config)
      for (const key of ['name', 'startDate', 'endDate', 'notes']) {
        if (body[key] !== undefined) trip[key] = String(body[key] ?? '')
      }
      saveDb(db)
      return ok(trip)
    }
    if (method === 'delete') {
      db.trips = db.trips.filter((t) => t.id !== trip.id)
      db.markers.forEach((m) => {
        if (m.tripId === trip.id) m.tripId = ''
      })
      saveDb(db)
      return ok({ id: trip.id })
    }
  }

  // ---------- shares ----------
  if (method === 'post' && path === '/api/shares') {
    const body = parseBody(config)
    const selected = body.type === 'selected'
    const ids = selected ? (body.markerIds || []).slice() : ownMarkers(db).map((m) => m.id)
    if (selected && !ids.length) return fail('请至少选择一条足迹')
    const share = {
      id: `share-${uid()}`,
      ownerId: db.currentUserId,
      token: uid().slice(0, 12),
      title: String(body.title || '我的旅行足迹'),
      description: String(body.description || ''),
      type: selected ? 'selected' : 'all',
      permission: body.permission === 'edit' ? 'edit' : 'view',
      isPublic: body.isPublic !== false,
      expiresAt: '',
      createdAt: nowIso(),
      markerIds: ids,
      members: []
    }
    db.shares.unshift(share)
    saveDb(db)
    return ok(shareSummary(db, share, db.currentUserId))
  }

  if (method === 'get' && path === '/api/shares') {
    return ok(
      db.shares
        .filter((s) => s.ownerId === db.currentUserId)
        .map((s) => shareSummary(db, s, db.currentUserId))
    )
  }

  if (method === 'get' && path === '/api/shares/inbox') {
    return ok(
      db.shares
        .filter(
          (s) =>
            s.ownerId !== db.currentUserId &&
            (s.members || []).some((m) => m.userId === db.currentUserId)
        )
        .map((s) => shareSummary(db, s, db.currentUserId))
    )
  }

  const shareMemberMatch = path.match(/^\/api\/shares\/([^/]+)\/members\/([^/]+)$/)
  if (shareMemberMatch) {
    const share = findShare(db, shareMemberMatch[1])
    if (!share) return fail('共享地图不存在')
    if (method === 'delete') {
      const target = shareMemberMatch[2] === 'me' ? db.currentUserId : shareMemberMatch[2]
      share.members = (share.members || []).filter((m) => m.userId !== target)
      saveDb(db)
      return ok({ ok: '1' })
    }
  }

  const shareMemberAddMatch = path.match(/^\/api\/shares\/([^/]+)\/members$/)
  if (shareMemberAddMatch && method === 'post') {
    const share = findShare(db, shareMemberAddMatch[1])
    if (!share) return fail('共享地图不存在')
    if (share.ownerId !== db.currentUserId) return fail('只有创建者可以邀请成员')
    const body = parseBody(config)
    const username = String(body.username || '').trim()
    if (!username) return fail('请填写用户名')
    let user = db.users.find((u) => u.username === username)
    if (!user) {
      user = {
        id: `user-${uid()}`,
        username,
        email: '',
        displayName: username,
        avatar: '',
        role: 'user',
        createdAt: nowIso(),
        updatedAt: nowIso()
      }
      db.users.push(user)
    }
    if (user.id === db.currentUserId) return fail('不能邀请自己')
    if (!(share.members || []).some((m) => m.userId === user.id)) {
      share.members.push({
        userId: user.id,
        permission: body.permission === 'edit' ? 'edit' : 'view',
        createdAt: nowIso()
      })
    }
    saveDb(db)
    return ok(shareSummary(db, share, db.currentUserId))
  }

  const shareMatch = path.match(/^\/api\/shares\/([^/]+)$/)
  if (shareMatch) {
    const share = findShare(db, shareMatch[1])
    if (!share) return fail('共享地图不存在')
    if (method === 'put') {
      if (share.ownerId !== db.currentUserId) return fail('只有创建者可以修改共享地图')
      const body = parseBody(config)
      if (body.title !== undefined) share.title = String(body.title || '我的旅行足迹')
      if (body.description !== undefined) share.description = String(body.description || '')
      if (body.permission !== undefined) share.permission = body.permission === 'edit' ? 'edit' : 'view'
      if (body.isPublic !== undefined) share.isPublic = Boolean(body.isPublic)
      saveDb(db)
      return ok(shareSummary(db, share, db.currentUserId))
    }
    if (method === 'delete') {
      if (share.ownerId !== db.currentUserId) return fail('只有创建者可以撤销共享地图')
      db.shares = db.shares.filter((s) => s.id !== share.id)
      saveDb(db)
      return ok({ id: share.id })
    }
  }

  const publicShareMatch = path.match(/^\/api\/s\/([^/]+)$/)
  if (method === 'get' && publicShareMatch) {
    const token = decodeURIComponent(publicShareMatch[1])
    const share = db.shares.find((s) => s.token === token)
    if (!share) return fail('共享地图不存在或已失效')
    if (!share.isPublic && share.ownerId !== db.currentUserId) {
      const member = (share.members || []).some((m) => m.userId === db.currentUserId)
      if (!member) return fail('这是私密共享，请登录后查看')
    }
    return ok(shareView(db, share))
  }

  return fail(`演示模式未实现接口：${method.toUpperCase()} ${path}`)
}

export async function demoAdapter(config) {
  await wait()
  try {
    const db = loadDb()
    const { path, query } = splitUrl(config)
    const method = String(config.method || 'get').toLowerCase()
    const data = await route(db, method, path, query, config)
    return {
      data,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      request: {}
    }
  } catch (err) {
    return {
      data: fail(err?.message || '演示接口出错'),
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      request: {}
    }
  }
}
