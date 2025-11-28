const neo4j = require('neo4j-driver')

const driver = neo4j.driver(
  'bolt://localhost:7687',       // ⚠️ PON EXACTAMENTE ESTO
  neo4j.auth.basic('neo4j', 'password') // ⚠️ CAMBIA por tu password REAL
)

async function test() {
  const session = driver.session({ database: 'idealista' }) // <-- si falla, probaremos SIN esto
  try {
    const res = await session.run('RETURN 1 AS ok')
    console.log('CONEXIÓN OK:', res.records[0].get('ok'))
  } catch (err) {
    console.error('❌ ERROR:', err.code)
  } finally {
    await session.close()
    await driver.close()
  }
}

test()
