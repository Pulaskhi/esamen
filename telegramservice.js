// telegramservice.js

const TelegramBot = require('node-telegram-bot-api')
const Neo4jPisosService = require('./neo4jPisosService')     // Filtros con Cypher
const { searchInChroma } = require('./searchPisosChroma')    // IA Semántica con ChromaDB

class TelegramService {
  constructor(telegramToken, chatId = null) {
    this.token = telegramToken
    this.chatId = chatId
    this.bot = new TelegramBot(this.token, { polling: true })
    this.neo4j = new Neo4jPisosService()

    console.log('🤖 Bot de Telegram escuchando...')

    this.bot.on('message', async (msg) => {
      const chatId = this.chatId || msg.chat.id
      const text = msg.text?.trim()

      if (!text) return

      if (text === '/help') return this.commandHelp(chatId)

      // 🧠 IA SEMÁNTICA
      if (text.startsWith('/buscarIA')) {
        const query = text.split(' ').slice(1).join(' ')
        return this.commandBuscarIA(chatId, query)
      }

      // 🔎 Búsqueda estructurada (Neo4j)
      if (text.startsWith('/buscar')) {
        const query = text.split(' ').slice(1).join(' ')
        return this.commandBuscar(chatId, query)
      }

      // Mensaje por defecto
      return this.sendMessage(chatId, '❓ Usa */help* para ver los comandos disponibles.')
    })
  }

  // 📌 AYUDA
  async commandHelp(chatId) {
    const helpText = `
✨ *COMANDOS DISPONIBLES*  

🧠 *IA SEMÁNTICA (ChromaDB)*  
/buscarIA quiero terraza con vistas al mar  
/buscarIA necesito algo cerca del aeropuerto

🔎 *Filtros por datos reales (Neo4j)*  
/buscar jardin  
/buscar precio<2000  
/buscar zona="Ciudad Jardín"  
/buscar 3 habitaciones palma

📌 Tip: escribe frases largas para activar la IA.
`
    await this.sendMessage(chatId, helpText)
  }

  // 🔎 BÚSQUEDA CON NEO4J
  async commandBuscar(chatId, query) {
    if (!query) return this.sendMessage(chatId, '⚠️ Debes escribir algo después de /buscar')

    const results = await this.neo4j.searchPisos(query)
    if (!results.length) return this.sendMessage(chatId, '❌ No encontré pisos con esos filtros.')

    return this.sendPisos(chatId, results, '🏠 *Pisos encontrados:*')
  }

  // 🧠 BÚSQUEDA SEMÁNTICA CON IA
  async commandBuscarIA(chatId, query) {
    if (!query) return this.sendMessage(chatId, '⚠️ Debes escribir algo después de /buscarIA')

    const semResults = await searchInChroma(query)
    if (!semResults.length) return this.sendMessage(chatId, '❌ No encontré nada similar con IA.')

    return this.sendPisos(chatId, semResults, '🧠 *Búsqueda Inteligente:*')
  }

  // 📩 MOSTRAR RESULTADOS
  async sendPisos(chatId, pisos, title) {
    let msg = `${title}\n\n`
    for (const p of pisos) {
      msg += `📍 *${p.zona}*\n`
      msg += `💰 ${p.precio}€\n`
      msg += `📏 ${p.metros} m²\n`
      msg += `🛏 ${p.habitaciones} hab\n`
      msg += `🗓 ID: _${p.id}_\n`
      msg += `──────────────\n`
    }
    await this.sendMessage(chatId, msg)
  }

  async sendMessage(chatId, message) {
    try {
      await this.bot.sendMessage(chatId, message, { parse_mode: 'Markdown' })
    } catch (err) {
      console.error('❌ Error enviando mensaje:', err)
    }
  }
}

module.exports = TelegramService
