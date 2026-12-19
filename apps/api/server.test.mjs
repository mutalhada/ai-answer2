import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { server } from './server.mjs'

test('가상 상품 조회와 없는 상품 처리', async t => {
  server.listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port + '/products/'
  const response = await fetch(base + 'demo-001')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /^application\/json/)
  const item = await response.json()
  assert.deepEqual(item.weight, { value: 500, unit: 'g' })
  assert.equal(item.verification, 'unverified')
  assert.equal(item.purchaseUrl, null)
  assert.equal((await fetch(base + 'missing')).status, 404)
})
