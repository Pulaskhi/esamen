const TelegramService = require('./telegramservice')
const Neo4jPisosService = require('./neo4jPisosService')

// 🔹 tu token de telegram
const TELEGRAM_TOKEN = '8250295378:AAFuosB14iZrT2TSKNiSv9uXkbO4VVamTF8'

// Iniciar el bot de Telegram
const telegram = new TelegramService(TELEGRAM_TOKEN)

console.log('🤖 Bot de Telegram iniciado. Escuchando mensajes...')

// ⚠️ Ya NO insertamos datos desde aquí.
// SI ALGUNA VEZ QUIERES CARGAR LOS PISOS DESDE AQUÍ,
// QUITA LOS COMENTARIOS DE ABAJO:

/*
;(async () => {
  const neo4jService = new Neo4jPisosService()
  await neo4jService.insertPisos()
  console.log('Datos guardados en Neo4j ✔️')
})()
*/
