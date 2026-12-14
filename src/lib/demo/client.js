// Cliente Supabase simulado para el modo demo. Implementa solo lo que la app usa:
//   from(tabla).select(cols con embeds, {count, head}) / insert / update / delete
//   filtros: eq neq gt gte lt lte is in or · order · limit · single · maybeSingle
//   auth (sesión demo), rpc / channel / functions / storage como stubs.
// No hace ninguna request de red.
import { getDb, guardar } from './store'
import { demoToast } from './index'

const LATENCIA_MS = 90

// Relaciones: to-one por FK en la fila, to-many por FK en la tabla destino.
const RELACIONES = {
  turnos: {
    pacientes: { tipo: 'uno', fk: 'paciente_id' },
    profesionales: { tipo: 'uno', fk: 'profesional_id' },
    especialidades: { tipo: 'uno', fk: 'especialidad_id' },
  },
  profesionales: {
    especialidades: { tipo: 'uno', fk: 'especialidad_id' },
    disponibilidad: { tipo: 'muchos', fk: 'profesional_id' },
  },
  excepciones_disponibilidad: {
    profesionales: { tipo: 'uno', fk: 'profesional_id' },
  },
}

const COLUMNAS_HORA = ['hora', 'hora_inicio', 'hora_fin']
const ESTADOS_TURNO = ['pendiente', 'confirmado', 'cancelado', 'reprogramado']

const uuid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`
const token = () => Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
const clonar = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)))
const esperar = () => new Promise((r) => setTimeout(r, LATENCIA_MS))

const err = (message, code) => ({ message, code, details: null, hint: null })

// Separa por comas de primer nivel (ignora las de dentro de paréntesis).
function splitTop(str) {
  const out = []
  let nivel = 0
  let actual = ''
  for (const ch of str) {
    if (ch === '(') nivel++
    if (ch === ')') nivel--
    if (ch === ',' && nivel === 0) {
      out.push(actual.trim())
      actual = ''
    } else actual += ch
  }
  if (actual.trim()) out.push(actual.trim())
  return out
}

function parseSelect(cols = '*') {
  const campos = []
  const embeds = []
  for (const item of splitTop(cols)) {
    const m = item.match(/^(?:(\w+):)?(\w+)(?:!\w+)?\(([\s\S]*)\)$/)
    if (m) embeds.push({ alias: m[1] ?? m[2], tabla: m[2], cols: m[3] })
    else campos.push(item)
  }
  return { campos, embeds }
}

function proyectar(fila, cols, tabla, db) {
  const { campos, embeds } = parseSelect(cols)
  const salida = {}
  if (campos.includes('*') || campos.length === 0) Object.assign(salida, fila)
  else for (const c of campos) salida[c] = fila[c]

  for (const e of embeds) {
    const rel = RELACIONES[tabla]?.[e.tabla]
    if (!rel) continue
    if (rel.tipo === 'uno') {
      const destino = (db[e.tabla] ?? []).find((r) => r.id === fila[rel.fk])
      salida[e.alias] = destino ? proyectar(destino, e.cols, e.tabla, db) : null
    } else {
      salida[e.alias] = (db[e.tabla] ?? [])
        .filter((r) => r[rel.fk] === fila.id)
        .map((r) => proyectar(r, e.cols, e.tabla, db))
    }
  }
  return salida
}

function normalizarValor(col, val) {
  if (COLUMNAS_HORA.includes(col) && typeof val === 'string' && /^\d{2}:\d{2}$/.test(val)) return `${val}:00`
  return val
}

// Condición "col.op.valor" (usada por .or())
function condicionDeString(s) {
  const [col, op, ...resto] = s.split('.')
  const raw = resto.join('.')
  return { col, op, val: op === 'is' ? (raw === 'null' ? null : raw === 'true') : raw }
}

function cumple(fila, { col, op, val }) {
  const v = fila[col]
  switch (op) {
    case 'eq': return v === val || (v != null && val != null && String(v) === String(val))
    case 'neq': return !(v === val || (v != null && val != null && String(v) === String(val)))
    case 'gt': return v > val
    case 'gte': return v >= val
    case 'lt': return v < val
    case 'lte': return v <= val
    case 'is': return val === null ? v == null : v === val
    case 'in': return val.map(String).includes(String(v))
    default: return true
  }
}

function comparar(a, b) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'string' && typeof b === 'string') return a.localeCompare(b, 'es')
  return a < b ? -1 : a > b ? 1 : 0
}

class Query {
  constructor(tabla) {
    this.tabla = tabla
    this.op = 'select'
    this.cols = '*'
    this.opts = {}
    this.payload = null
    this.filtros = [] // cada uno es un array de condiciones unidas por OR
    this.orden = []
    this.limite = null
    this.modo = 'lista' // lista | single | maybe
    this.devuelve = false
  }

  select(cols = '*', opts = {}) {
    this.cols = cols
    this.opts = opts
    if (this.op !== 'select') this.devuelve = true
    return this
  }
  insert(v) { this.op = 'insert'; this.payload = v; return this }
  update(v) { this.op = 'update'; this.payload = v; return this }
  delete() { this.op = 'delete'; return this }

  _f(col, op, val) { this.filtros.push([{ col, op, val }]); return this }
  eq(c, v) { return this._f(c, 'eq', v) }
  neq(c, v) { return this._f(c, 'neq', v) }
  gt(c, v) { return this._f(c, 'gt', v) }
  gte(c, v) { return this._f(c, 'gte', v) }
  lt(c, v) { return this._f(c, 'lt', v) }
  lte(c, v) { return this._f(c, 'lte', v) }
  is(c, v) { return this._f(c, 'is', v) }
  in(c, v) { return this._f(c, 'in', v) }
  or(str) { this.filtros.push(splitTop(str).map(condicionDeString)); return this }
  order(col, { ascending = true } = {}) { this.orden.push({ col, ascending }); return this }
  limit(n) { this.limite = n; return this }
  single() { this.modo = 'single'; return this }
  maybeSingle() { this.modo = 'maybe'; return this }

  then(resolve, reject) {
    return esperar().then(() => this._ejecutar()).then(resolve, reject)
  }

  _ejecutar() {
    const db = getDb()
    const filas = db[this.tabla]
    if (!filas) return { data: null, error: err(`relation "public.${this.tabla}" does not exist`, '42P01') }

    const coincide = (f) => this.filtros.every((grupo) => grupo.some((c) => cumple(f, c)))
    let res
    try {
      res = this._operar(db, filas, coincide)
    } catch (e) {
      return { data: null, error: e.code ? e : err(e.message) }
    }
    if (res.error) return { data: null, error: res.error }
    return this._armarRespuesta(db, res.filas, res.count)
  }

  _operar(db, filas, coincide) {
    if (this.op === 'select') {
      let sel = filas.filter(coincide)
      const count = sel.length
      for (const o of [...this.orden].reverse()) {
        sel = [...sel].sort((a, b) => (o.ascending ? 1 : -1) * comparar(a[o.col], b[o.col]))
      }
      if (this.limite != null) sel = sel.slice(0, this.limite)
      return { filas: sel, count }
    }

    if (this.op === 'insert') {
      const lote = Array.isArray(this.payload) ? this.payload : [this.payload]
      const nuevas = lote.map((v) => this._completarInsert(db, v))
      filas.push(...nuevas)
      guardar()
      if (this.tabla === 'turnos') demoToast('Demo: confirmación por WhatsApp simulada (no se envió nada)')
      return { filas: nuevas, count: nuevas.length }
    }

    if (this.op === 'update') {
      const afectadas = filas.filter(coincide)
      for (const f of afectadas) {
        const cambios = Object.fromEntries(Object.entries(this.payload).map(([k, v]) => [k, normalizarValor(k, v)]))
        if (this.tabla === 'turnos' && cambios.estado && !ESTADOS_TURNO.includes(cambios.estado)) {
          throw err('new row for relation "turnos" violates check constraint "turnos_estado_check"', '23514')
        }
        Object.assign(f, cambios)
      }
      guardar()
      if (this.tabla === 'turnos' && 'estado' in this.payload && afectadas.length) {
        demoToast('Demo: aviso al paciente por WhatsApp simulado (no se envió nada)')
      }
      return { filas: afectadas, count: afectadas.length }
    }

    // delete
    const borradas = filas.filter(coincide)
    db[this.tabla] = filas.filter((f) => !borradas.includes(f))
    guardar()
    return { filas: borradas, count: borradas.length }
  }

  _completarInsert(db, v) {
    const fila = { id: uuid(), created_at: new Date().toISOString(), ...Object.fromEntries(Object.entries(v).map(([k, x]) => [k, normalizarValor(k, x)])) }
    if (this.tabla === 'turnos') {
      fila.estado ??= 'pendiente'
      fila.token ??= token()
      for (const c of ['profesional_id', 'notas_internas', 'derivado_por', 'motivo']) fila[c] ??= null
      if (!ESTADOS_TURNO.includes(fila.estado)) {
        throw err('new row for relation "turnos" violates check constraint "turnos_estado_check"', '23514')
      }
      if (!fila.fecha || !fila.hora) throw err('null value in column "fecha" or "hora" violates not-null constraint', '23502')
      for (const [fk, tabla] of [['paciente_id', 'pacientes'], ['profesional_id', 'profesionales'], ['especialidad_id', 'especialidades']]) {
        if (fila[fk] && !db[tabla].some((r) => r.id === fila[fk])) {
          throw err(`insert or update on table "turnos" violates foreign key constraint on ${fk}`, '23503')
        }
      }
    }
    if (this.tabla === 'pacientes') {
      if (!fila.nombre || !fila.apellido) throw err('null value in column "nombre" violates not-null constraint', '23502')
      for (const c of ['dni', 'telefono', 'email', 'obra_social']) fila[c] ??= null
    }
    if (this.tabla === 'excepciones_disponibilidad') {
      for (const c of ['profesional_id', 'hora_inicio', 'hora_fin', 'motivo']) fila[c] ??= null
    }
    return fila
  }

  _armarRespuesta(db, filas, count) {
    // select con head:true → solo conteo
    if (this.op === 'select' && this.opts.head) {
      return { data: null, count: this.opts.count ? count : null, error: null }
    }
    // insert/update/delete sin .select() → no devuelven filas
    if (this.op !== 'select' && !this.devuelve) return { data: null, error: null }

    const salida = filas.map((f) => clonar(proyectar(f, this.cols, this.tabla, db)))
    const extra = this.op === 'select' && this.opts.count ? { count } : {}

    if (this.modo === 'lista') return { data: salida, error: null, ...extra }
    if (this.modo === 'maybe') {
      if (salida.length > 1) return { data: null, error: err('JSON object requested, multiple rows returned', 'PGRST116') }
      return { data: salida[0] ?? null, error: null }
    }
    if (salida.length !== 1) {
      return { data: null, error: err('JSON object requested, multiple (or no) rows returned', 'PGRST116') }
    }
    return { data: salida[0], error: null }
  }
}

const USUARIO_DEMO = { id: 'user-demo', email: 'demo@cruzdelsur.test', role: 'authenticated', app_metadata: {}, user_metadata: {} }
const SESION_DEMO = { access_token: 'demo', refresh_token: 'demo', user: USUARIO_DEMO, expires_in: 3600, token_type: 'bearer' }

export function createDemoClient() {
  return {
    from: (tabla) => new Query(tabla),
    rpc: async (fn) => {
      demoToast(`Demo: función "${fn}" simulada`)
      return { data: null, error: null }
    },
    auth: {
      getSession: async () => ({ data: { session: SESION_DEMO }, error: null }),
      getUser: async () => ({ data: { user: USUARIO_DEMO }, error: null }),
      onAuthStateChange: (cb) => {
        setTimeout(() => cb('INITIAL_SESSION', SESION_DEMO), 0)
        return { data: { subscription: { unsubscribe() {} } } }
      },
      signInWithPassword: async () => ({ data: { user: USUARIO_DEMO, session: SESION_DEMO }, error: null }),
      signOut: async () => ({ error: null }),
    },
    channel: () => {
      const canal = { on: () => canal, subscribe: () => canal, unsubscribe: async () => 'ok' }
      return canal
    },
    removeChannel: async () => 'ok',
    functions: {
      invoke: async (nombre) => {
        demoToast(`Demo: acción "${nombre}" simulada`)
        return { data: { simulated: true }, error: null }
      },
    },
    storage: {
      from: () => ({
        upload: async (path) => ({ data: { path }, error: null }),
        getPublicUrl: (path) => ({ data: { publicUrl: path } }),
      }),
    },
  }
}
