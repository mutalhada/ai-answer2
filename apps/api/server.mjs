import { createServer } from 'node:http'

const product = {
  id: 'demo-001',
  name: '테스트용 고양이 사료',
  weight: { value: 500, unit: 'g' },
  source: 'synthetic',
  verification: 'unverified',
  purchaseUrl: null
}

export const server = createServer((request, response) => {
  const found = request.method === 'GET' && request.url === '/products/demo-001'
  response.writeHead(found ? 200 : 404, { 'Content-Type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(found ? product : { error: 'not_found' }))
})

if (import.meta.main) {
  server.listen(3000, '127.0.0.1', () => console.log('http://127.0.0.1:3000/products/demo-001'))
}
