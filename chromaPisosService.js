// chromaPisosService.js
require('dotenv').config()
const fs = require('fs')
const { ChromaClient } = require('chromadb')
const { DefaultEmbeddingFunction } = require('@chroma-core/default-embed')

class ChromaPisosService {
  constructor() {
    this.embeddingFn = new DefaultEmbeddingFunction()

    this.client = new ChromaClient({
      host: 'localhost',
      port: 8000,
      ssl: false
    })
  }

  async loadPisosToChroma() {
    try {
      const raw = fs.readFileSync('./pisos.json', 'utf8')
      const pisos = JSON.parse(raw)

      console.log(`📦 Insertando ${pisos.length} pisos a ChromaDB...`)

      try { await this.client.deleteCollection({ name: 'pisos_idealista' }) } catch (_) {}

      const collection = await this.client.createCollection({
        name: 'pisos_idealista',
        metadata: { origen: 'idealista' },
        embeddingFunction: this.embeddingFn
      })

      const ids = []
      const metadatas = []
      const documents = []

      pisos.forEach((p, idx) => {

        // 🛡️ 1️⃣ ID — SIEMPRE STRING
        ids.push(String(p.id || idx))

        // 🛡️ 2️⃣ METADATA — NUNCA NULL, SIEMPRE STRING o NUMBER
        metadatas.push({
          zona: typeof p.zona === 'string' ? p.zona : 'Sin zona',
          precio: isNaN(Number(p.precio)) ? null : Number(p.precio),
          metros: isNaN(Number(p.metros)) ? null : Number(p.metros),
          habitaciones: isNaN(Number(p.habitaciones)) ? null : Number(p.habitaciones)
        })

        // 🛡️ 3️⃣ DOCUMENT — STRING LIMPIA Y CORTA
        const doc = `
          Zona: ${p.zona || 'Sin zona'}
          Metros: ${p.metros || 'N/A'}
          Habitaciones: ${p.habitaciones || 'N/A'}
          Precio: ${p.precio || 'N/A'}
          Descripción: ${p.descripcion || ''}
        `.replace(/\s+/g, ' ').trim()

        documents.push(doc)
      })

      console.log("📏 ids:", ids.length)
      console.log("📏 documents:", documents.length)
      console.log("📏 metadatas:", metadatas.length)

      // 🛡️ VALIDACIÓN FINAL
      if (ids.length !== documents.length || ids.length !== metadatas.length) {
        throw new Error('❌ Arrays con tamaños distintos — abortando inserción')
      }

      // 🚀 INSERTAR
      await collection.add({ ids, metadatas, documents })
      console.log(`🎉 ¡CARGADOS ${ids.length} PISOS EN CHROMA CORRECTAMENTE!`)
    } catch (err) {
      console.error('❌ Error en Chroma:', err)
    }
  }
}

if (require.main === module) {
  (async () => {
    const svc = new ChromaPisosService()
    await svc.loadPisosToChroma()
  })()
}

module.exports = ChromaPisosService
