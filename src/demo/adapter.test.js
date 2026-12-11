import { beforeEach, describe, expect, it } from 'vitest'
import { demoAdapter } from './adapter'
import { resetDb } from './store'

const memory = new Map()

globalThis.localStorage = {
  getItem: (key) => (memory.has(key) ? memory.get(key) : null),
  setItem: (key, value) => memory.set(key, String(value)),
  removeItem: (key) => memory.delete(key),
  clear: () => memory.clear()
}

async function call(method, url, data) {
  const response = await demoAdapter({ method, url, data })
  return response.data
}

describe('demo adapter', () => {
  beforeEach(() => {
    memory.clear()
    resetDb()
  })

  it('returns the demo user, trips and eight own markers', async () => {
    const me = await call('get', '/api/auth/me')
    expect(me.data.username).toBe('demo')

    const markers = await call('get', '/api/markers')
    expect(markers.success).toBe(true)
    expect(markers.data).toHaveLength(8)
    expect(markers.data[0].author.displayName).toBe('旅迹体验官')

    const trips = await call('get', '/api/trips')
    expect(trips.data).toHaveLength(3)
  })

  it('creates and deletes a marker', async () => {
    const created = await call('post', '/api/markers', {
      name: '测试地点',
      longitude: '120.1',
      latitude: '30.2',
      category: '城市漫步',
      photos: []
    })
    expect(created.success).toBe(true)

    let markers = await call('get', '/api/markers')
    expect(markers.data).toHaveLength(9)

    const removed = await call('delete', `/api/markers/${created.data.id}`)
    expect(removed.success).toBe(true)

    markers = await call('get', '/api/markers')
    expect(markers.data).toHaveLength(8)
  })

  it('loads the read-only demo share', async () => {
    const view = await call('get', '/api/s/demo')
    expect(view.success).toBe(true)
    expect(view.data.canEdit).toBe(false)
    expect(view.data.share.title).toBe('旅迹 · 示例共享地图')
    expect(view.data.markers).toHaveLength(12)
    expect(view.data.share.participants).toHaveLength(2)
  })

  it('creates a share and lists it under my shares', async () => {
    const created = await call('post', '/api/shares', {
      title: '测试共享',
      type: 'selected',
      markerIds: ['m-west-lake'],
      isPublic: true,
      permission: 'view'
    })
    expect(created.success).toBe(true)
    expect(created.data.markerCount).toBe(1)

    const mine = await call('get', '/api/shares')
    expect(mine.data.some((s) => s.id === created.data.id)).toBe(true)

    const view = await call('get', `/api/s/${created.data.token}`)
    expect(view.data.canEdit).toBe(true)
    expect(view.data.markers).toHaveLength(1)
  })
})
