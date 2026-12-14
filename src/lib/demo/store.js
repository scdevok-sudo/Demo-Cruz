// "Base de datos" en memoria con persistencia en localStorage.
// Si cambia el día o la versión del seed, se regenera (las fechas son relativas a hoy).
import { buildSeed, toISO } from './seed'

const KEY = 'cds_demo_db'
const VERSION = 1

let db = null

function leer() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (raw && raw.version === VERSION && raw.dia === toISO(new Date())) return raw.data
  } catch {
    // JSON corrupto → se regenera
  }
  return null
}

export function getDb() {
  if (!db) {
    db = leer() ?? buildSeed()
    guardar()
  }
  return db
}

export function guardar() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, dia: toISO(new Date()), data: db }))
  } catch {
    // localStorage lleno/bloqueado: la demo sigue funcionando solo en memoria
  }
}

export function resetDb() {
  db = buildSeed()
  guardar()
  localStorage.removeItem('cds_profesional_id')
  localStorage.removeItem('cds_rol')
}
