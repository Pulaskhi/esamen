const neo4j = require('neo4j-driver')
const fs = require('fs')

class Neo4jPisosService {
  constructor () {
    this.driver = neo4j.driver(
      'bolt://localhost:7687',
      neo4j.auth.basic('neo4j', 'password') // tu password real
    )
  }

  // 🔍 NUEVO MÉTODO: búsqueda por texto
  async searchPisos(query) {
    const session = this.driver.session({ database: 'idealista' })

    try {
      const cypher = `
        MATCH (p:Piso)
        WHERE toLower(p.zona)     CONTAINS toLower($q)
           OR toLower(p.descripcion) CONTAINS toLower($q)
           OR toString(p.precio) CONTAINS $q
           OR toString(p.habitaciones) CONTAINS $q
           OR toString(p.metros) CONTAINS $q
        RETURN p LIMIT 20
      `

      const result = await session.run(cypher, { q: query })

      // Neo4j devuelve un array de registros — lo convertimos a JSON
      return result.records.map(r => r.get('p').properties)
    } catch (err) {
      console.error('❌ Error en searchPisos:', err)
      return []
    } finally {
      await session.close()
    }
  }

  // 📥 Insertar pisos desde JSON
  async insertPisos () {
    const data = JSON.parse(fs.readFileSync('./pisos.json', 'utf8'))
    console.log(`📦 Cargando ${data.length} pisos...`)

    const session = this.driver.session({ database: 'idealista' })

    try {
      let count = 0
      for (const p of data) {
        await session.run(
          `
            MERGE (p:Piso { id: $id })
            SET p = $props,
                p.updatedAt = datetime()
          `,
          { id: p.id, props: p }
        )
        count++
        console.log(`✔️ Insertado: ${count}/${data.length}`)
      }

      console.log('🎉 TODOS los pisos insertados correctamente')
    } catch (err) {
      console.error('❌ Error insertando pisos:', err)
    } finally {
      await session.close()
      await this.driver.close()
    }
  }
}

module.exports = Neo4jPisosService

// 🧪 SOLO cuando ejecutas: node neo4jPisosService.js
if (require.main === module) {
  (async () => {
    const service = new Neo4jPisosService()
    await service.insertPisos()
  })()
}
