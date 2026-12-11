import { DEMO_DB_VERSION, seedDb } from './seed'

export const DEMO_DB_KEY = 'tf_demo_db_v1'
let cached = null

export function loadDb() {
  if (cached) return cached
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.version === DEMO_DB_VERSION && Array.isArray(parsed.markers)) {
        cached = parsed
        return cached
      }
    }
  } catch {
    // 损坏或旧版本数据直接重建
  }
  cached = seedDb()
  try {
    persist(cached)
  } catch {
    // 浏览器禁用存储时退化为内存演示
  }
  return cached
}

function persist(db) {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db))
  } catch {
    throw new Error('演示数据空间不足，请重置演示数据后重试，或换一张更小的图片')
  }
}

export function saveDb(db) {
  cached = db
  persist(db)
}

export function resetDb() {
  cached = null
  try {
    localStorage.removeItem(DEMO_DB_KEY)
  } catch {
    // ignore
  }
}

export function publicUser(user) {
  if (!user) return null
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName || user.username,
    avatar: user.avatar || '',
    role: user.role || 'user'
  }
}

export function currentUser(db) {
  return db.users.find((u) => u.id === db.currentUserId) || db.users[0]
}

export function userById(db, id) {
  return db.users.find((u) => u.id === id) || null
}

export function attachAuthor(db, marker) {
  return { ...marker, author: publicUser(userById(db, marker.userId)) }
}

export function markersForShare(db, share) {
  return share.markerIds
    .map((id) => db.markers.find((m) => m.id === id))
    .filter(Boolean)
}

export function shareSummary(db, share, viewerId) {
  const owner = publicUser(userById(db, share.ownerId))
  const markers = markersForShare(db, share)
  const members = (share.members || []).map((row) => {
    const user = publicUser(userById(db, row.userId))
    return {
      userId: row.userId,
      username: user?.username || '',
      displayName: user?.displayName || user?.username || '',
      avatar: user?.avatar || '',
      permission: row.permission || 'view',
      createdAt: row.createdAt || ''
    }
  })
  const participants = []
  const seen = new Set()
  for (const person of [owner, ...members.map((m) => userById(db, m.userId))]) {
    const pub = publicUser(person)
    if (!pub || seen.has(pub.id)) continue
    seen.add(pub.id)
    participants.push(pub)
  }

  let myPermission = 'view'
  if (share.ownerId === viewerId) myPermission = 'edit'
  else {
    const row = (share.members || []).find((m) => m.userId === viewerId)
    if (row?.permission) myPermission = row.permission
  }

  const { markerIds, members: _memberRows, readonly, ...fields } = share
  return {
    ...fields,
    owner,
    markerCount: markers.length,
    members,
    participants,
    myPermission
  }
}

export function shareView(db, share) {
  const viewerId = db.currentUserId
  const summary = shareSummary(db, share, viewerId)
  const isOwner = share.ownerId === viewerId
  const row = (share.members || []).find((m) => m.userId === viewerId)
  const canEdit = !share.readonly && (isOwner || row?.permission === 'edit')
  summary.myPermission = canEdit ? 'edit' : 'view'
  return {
    share: summary,
    markers: markersForShare(db, share).map((m) => attachAuthor(db, m)),
    canEdit
  }
}
