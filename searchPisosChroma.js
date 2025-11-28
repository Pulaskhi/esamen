// searchPisosChroma.js
require('dotenv').config()
const { ChromaClient } = require('chromadb')
const { DefaultEmbeddingFunction } = require('@chroma-core/default-embed')

// 👇 Cliente apuntando a un servidor HTTP en localhost:8000
const client = new ChromaClient({
  host: 'localhost',
  port: 8000,
  ssl: false
  // alternativamente:
  // url: 'http://localhost:8000'
})

const embedder = new DefaultEmbeddingFunction()
const COLLECTION_NAME = 'pisos_idealista'

async function searchInChroma(query) {
  try {
    const collection = await client.getCollection({
      name: COLLECTION_NAME,
      embeddingFunction: embedder
    })

    const results = await collection.query({
      nResults: 5,
      queryTexts: [query]
    })

    const ids = results.ids?.[0] || []
    const metas = results.metadatas?.[0] || []
    const docs = results.documents?.[0] || []

    return ids.map((id, idx) => ({
      id,
      zona: metas[idx]?.zona || 'Sin zona',
      precio: metas[idx]?.precio || 'Desconocido',
      metros: metas[idx]?.metros || '-',
      habitaciones: metas[idx]?.habitaciones || '-',
      descripcion: docs[idx] || metas[idx]?.descripcion || ''
    }))
  } catch (err) {
    console.error('❌ Error en searchInChroma:', err)
    return []
  }
}

module.exports = { searchInChroma }
