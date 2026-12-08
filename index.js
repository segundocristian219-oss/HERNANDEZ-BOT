import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys'
import pino from 'pino'
import './config.js'
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./session')
  const { version } = await fetchLatestBaileysVersion()
  const conn = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }), printQRInTerminal: true, browser: ['Hernandez Bot', 'Chrome', '1.0'] })
  conn.ev.on('creds.update', saveCreds)

  // BIENVENIDA + DESPEDIDA - lo más importante
  conn.ev.on('group-participants.update', async (u) => {
    try {
      if (u.action !== 'add' && u.action !== 'remove') return
      for (let jid of u.participants) {
        let user = `@${jid.split('@')[0]}`
        let text = u.action === 'add'
          ? `» POR FIN LLEGAS\n» Hernández Bot\n» ${user}\n» lee la descripcion`
          : `*${user}*\n*TU AUSENCIA FUE COMO UN QLO*\n*CON OLOR A MRD* 😈`
        await conn.sendMessage(u.id, { text, mentions: [jid] })
      }
    } catch {}
  })

  // MENSAJES - solo .ping y .menu
  conn.ev.on('messages.upsert', async ({ messages }) => {
    for (let m of messages) {
      let text = m.message?.conversation || m.message?.extendedTextMessage?.text || ""
      if (text === '.ping') await conn.sendMessage(m.key.remoteJid, { text: '🏓 Pong! Hernández Bot activo' })
      if (text === '.menu') await conn.sendMessage(m.key.remoteJid, { text: 'Hernández Bot\n.menu\n.ping' })
    }
  })

  conn.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('[*] Conectado a Hernández Bot')
    if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start()
  })
}
start()