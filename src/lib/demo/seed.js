// Seed determinístico del modo demo. Todo es inventado.
// Las fechas son relativas a "hoy", así la demo nunca queda vieja.
// Mismo schema que supabase-schema.sql + supabase-migration-v2.sql.

const pad = (n) => String(n).padStart(2, '0')
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (d, n) => {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}
const aMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const aHora = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`
const sinTildes = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// PRNG con semilla fija (mulberry32) → mismo seed siempre.
function crearRng(semilla) {
  let a = semilla
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const ESPECIALIDADES = [
  { id: 'esp-general', nombre: 'Odontología General', duracion_turno: 30, color: '#4D8EA2' },
  { id: 'esp-orto', nombre: 'Ortopedia y Ortodoncia', duracion_turno: 30, color: '#2e9e6b' },
  { id: 'esp-implantes', nombre: 'Implantes y Cirugía', duracion_turno: 30, color: '#c47f00' },
  { id: 'esp-estetica', nombre: 'Estética Dental', duracion_turno: 30, color: '#d6578a' },
  { id: 'esp-atm', nombre: 'ATM — Articulación Temporomandibular', duracion_turno: 45, color: '#a78bfa' },
  { id: 'esp-pediatria', nombre: 'Odontopediatría', duracion_turno: 30, color: '#3b82c4' },
]

// dias: 1=lunes … 6=sábado. bloques: [inicio, fin]
const PROFESIONALES = [
  { id: 'prof-cabrera', nombre: 'Valeria', apellido: 'Cabrera', esp: 'esp-general', precio: 18000, os: true,
    agenda: [[[1, 2, 3, 4, 5], [['08:00', '12:00'], ['14:00', '18:00']]]] },
  { id: 'prof-peralta', nombre: 'Santiago', apellido: 'Peralta', esp: 'esp-general', precio: 20000, os: true,
    agenda: [[[1, 2, 4], [['09:00', '13:00']]], [[3, 5], [['15:00', '19:30']]]] },
  { id: 'prof-iturralde', nombre: 'Gonzalo', apellido: 'Iturralde', esp: 'esp-orto', precio: 25000, os: false,
    agenda: [[[1, 3, 4], [['14:00', '19:30']]]] },
  { id: 'prof-ferreyra', nombre: 'Camila', apellido: 'Ferreyra', esp: 'esp-orto', precio: 25000, os: true,
    agenda: [[[2, 5], [['14:00', '19:30']]], [[6], [['09:00', '13:00']]]] },
  { id: 'prof-barrionuevo', nombre: 'Julieta', apellido: 'Barrionuevo', esp: 'esp-implantes', precio: 45000, os: false,
    agenda: [[[2, 4], [['08:00', '13:00']]]] },
  { id: 'prof-quiroga', nombre: 'Ramiro', apellido: 'Quiroga', esp: 'esp-estetica', precio: 30000, os: false,
    agenda: [[[3], [['14:00', '19:30']]], [[5], [['09:00', '13:00']]]] },
  { id: 'prof-dominguez', nombre: 'Lucrecia', apellido: 'Domínguez', esp: 'esp-atm', precio: 28000, os: false,
    agenda: [[[3, 4], [['14:00', '18:00']]]] },
  { id: 'prof-roldan', nombre: 'Agustina', apellido: 'Roldán', esp: 'esp-pediatria', precio: 20000, os: true,
    agenda: [[[1, 2, 3], [['15:00', '19:00']]]] },
]

const NOMBRES = [
  'Lucía', 'Camila', 'Valentina', 'Sofía', 'Martina', 'Agustina', 'Julieta', 'Florencia', 'Micaela', 'Romina',
  'Carolina', 'Daniela', 'Paula', 'Natalia', 'Milagros', 'Abril', 'Candela', 'Brenda', 'Noelia', 'Rocío',
  'Matías', 'Nicolás', 'Tomás', 'Lautaro', 'Facundo', 'Franco', 'Federico', 'Joaquín', 'Santiago', 'Ezequiel',
  'Maximiliano', 'Gastón', 'Leandro', 'Emiliano', 'Bruno', 'Ignacio', 'Damián', 'Cristian', 'Walter', 'Hernán',
  'Mariela', 'Silvana',
]
const APELLIDOS = [
  'Gómez', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Pérez', 'García', 'Sánchez', 'Romero', 'Díaz',
  'Álvarez', 'Torres', 'Ruiz', 'Ramírez', 'Acosta', 'Benítez', 'Medina', 'Herrera', 'Suárez', 'Giménez',
  'Flores', 'Castro', 'Molina', 'Ortiz', 'Silva', 'Rojas', 'Núñez', 'Luna', 'Cabello', 'Ríos',
  'Morales', 'Vega', 'Godoy', 'Ledesma', 'Sosa', 'Aguirre', 'Cardozo', 'Villalba', 'Maidana', 'Bustos',
  'Paz', 'Arias',
]
const OBRAS_SOCIALES = [
  'IOMA', 'IOMA', 'IOMA', 'OSDE', 'OSDE', 'Swiss Medical', 'PAMI', 'Galeno', 'OMINT', 'Medifé',
  'Particular', 'Particular', 'Particular',
]

const MOTIVOS = {
  'esp-general': ['Control y limpieza', 'Dolor de muela', 'Arreglo de caries', 'Consulta por sensibilidad', 'Endodoncia', 'Extracción de muela de juicio', 'Primera consulta'],
  'esp-orto': ['Control de brackets', 'Ajuste de arco', 'Primera consulta de ortodoncia', 'Colocación de aparato', 'Control de retenedores', 'Ajuste mensual'],
  'esp-implantes': ['Evaluación de implante', 'Control post operatorio', 'Consulta implante unitario', 'Revisión de implante', 'Colocación de implante'],
  'esp-estetica': ['Blanqueamiento', 'Carillas', 'Limpieza y pulido', 'Consulta estética', 'Diseño de sonrisa'],
  'esp-atm': ['Dolor mandibular', 'Seguimiento ATM', 'Bruxismo', 'Colocación de placa miorrelajante', 'Control de placa'],
  'esp-pediatria': ['Control de niño', 'Aplicación de flúor', 'Primera consulta', 'Caries en diente de leche', 'Selladores'],
}
const NOTAS = [
  'Alergia a la penicilina.', 'Prefiere turnos a la tarde.', 'Viene con su hijo.', 'Pidió presupuesto por escrito.',
  'Ansiedad con el sillón, ir despacio.', 'Pagó seña por transferencia.', 'Reprogramó una vez.', 'Paciente diabético, avisar.',
]
const DERIVADORES = ['Dra. Méndez (clínica médica)', 'Dr. Giménez - Fonoaudiología', 'Lic. Paz - Kinesiología', 'Dra. Ocampo (pediatra)']

const SLOT_MIN = 30 // la turnera genera slots de 30 min, el seed respeta la misma grilla

export function buildSeed(hoy = new Date()) {
  const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  const rng = crearRng(20260715)
  const pick = (arr) => arr[Math.floor(rng() * arr.length)]
  const iso = (n) => toISO(addDays(base, n))
  const creado = (n) => addDays(base, n).toISOString()

  // Primer día hábil (lun-vie) a partir de offset n
  const habil = (n) => {
    let d = n
    while ([0, 6].includes(addDays(base, d).getDay())) d++
    return d
  }

  const especialidades = ESPECIALIDADES.map((e) => ({ ...e, activa: true, created_at: creado(-120) }))

  const profesionales = PROFESIONALES.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    apellido: p.apellido,
    especialidad_id: p.esp,
    activo: true,
    foto_url: null, // sin foto → Avatar muestra iniciales
    precio_consulta: p.precio,
    atiende_obra_social: p.os,
    duracion_turno_propio: null,
    created_at: creado(-120),
  }))

  const disponibilidad = []
  for (const p of PROFESIONALES) {
    for (const [dias, bloques] of p.agenda) {
      for (const dia of dias) {
        for (const [ini, fin] of bloques) {
          disponibilidad.push({
            id: `disp-${p.id}-${dia}-${ini.replace(':', '')}`,
            profesional_id: p.id,
            dia_semana: dia,
            hora_inicio: `${ini}:00`,
            hora_fin: `${fin}:00`,
          })
        }
      }
    }
  }

  // ── Excepciones (primero, para no sembrar turnos en días cerrados) ──
  const dFeriado = habil(9)
  const dCerrado = habil(3)
  const dReducido = habil(5) === dCerrado ? habil(6) : habil(5)
  const excepciones = [
    { id: 'exc-1', profesional_id: null, fecha: iso(habil(-12)), tipo: 'feriado', hora_inicio: null, hora_fin: null, motivo: 'Feriado nacional' },
    { id: 'exc-2', profesional_id: null, fecha: iso(dFeriado), tipo: 'feriado', hora_inicio: null, hora_fin: null, motivo: 'Feriado puente' },
    { id: 'exc-3', profesional_id: 'prof-iturralde', fecha: iso(dCerrado), tipo: 'cerrado', hora_inicio: null, hora_fin: null, motivo: 'Congreso de ortodoncia en Buenos Aires' },
    { id: 'exc-4', profesional_id: null, fecha: iso(dReducido), tipo: 'horario_reducido', hora_inicio: '08:00:00', hora_fin: '13:00:00', motivo: 'Capacitación del equipo por la tarde' },
  ].map((e) => ({ ...e, created_at: creado(-5) }))

  // ── Pacientes ──
  const apellidos = [...APELLIDOS].sort(() => rng() - 0.5)
  const dnis = new Set()
  const pacientes = NOMBRES.map((nombre, i) => {
    const apellido = apellidos[i % apellidos.length]
    let dni
    do dni = String(18000000 + Math.floor(rng() * 29000000))
    while (dnis.has(dni))
    dnis.add(dni)
    const conEmail = rng() > 0.25
    return {
      id: `pac-${pad(i + 1)}`,
      nombre,
      apellido,
      dni,
      telefono: `221${String(4000000 + Math.floor(rng() * 5999999))}`,
      email: conEmail ? `${sinTildes(nombre)}.${sinTildes(apellido)}${Math.floor(rng() * 90) + 10}@gmail.com` : null,
      obra_social: pick(OBRAS_SOCIALES),
      created_at: creado(-Math.floor(rng() * 200)),
    }
  })

  // ── Turnos: respetan disponibilidad, excepciones y no se pisan ──
  const bloqueado = (profId, fechaStr, hora) =>
    excepciones.some((e) => {
      if (e.fecha !== fechaStr) return false
      if (e.profesional_id && e.profesional_id !== profId) return false
      if (e.tipo === 'feriado' || e.tipo === 'cerrado') return true
      return hora < e.hora_inicio.slice(0, 5) || hora >= e.hora_fin.slice(0, 5)
    })

  const turnos = []
  let n = 0
  for (let off = -21; off <= 28; off++) {
    const fecha = addDays(base, off)
    const dow = fecha.getDay()
    if (dow === 0) continue
    const fechaStr = toISO(fecha)
    // Densidad: hoy y próximos días más cargados, pasado y futuro lejano más livianos.
    const dens = off === 0 ? 0.4 : off < 0 ? 0.075 : off <= 7 ? 0.14 : off <= 14 ? 0.07 : 0.035

    for (const p of PROFESIONALES) {
      for (const [dias, bloques] of p.agenda) {
        if (!dias.includes(dow)) continue
        for (const [ini, fin] of bloques) {
          for (let t = aMin(ini); t + SLOT_MIN <= aMin(fin); t += SLOT_MIN) {
            const hora = aHora(t)
            if (bloqueado(p.id, fechaStr, hora)) continue
            if (rng() > dens) continue

            const r = rng()
            let estado
            if (off < 0) estado = r < 0.78 ? 'confirmado' : r < 0.93 ? 'cancelado' : 'reprogramado'
            else estado = r < 0.55 ? 'confirmado' : r < 0.93 ? 'pendiente' : 'cancelado'
            // Algunos pendientes cercanos quedan "sin asignar" para mostrar el flujo de asignación
            const sinAsignar = estado === 'pendiente' && off >= 0 && off <= 4 && rng() < 0.5
            n++
            turnos.push({
              id: `turno-${pad(n)}`,
              paciente_id: pick(pacientes).id,
              profesional_id: sinAsignar ? null : p.id,
              especialidad_id: p.esp,
              fecha: fechaStr,
              hora: `${hora}:00`,
              motivo: pick(MOTIVOS[p.esp]),
              estado,
              token: Array.from({ length: 24 }, () => '0123456789abcdef'[Math.floor(rng() * 16)]).join(''),
              notas_internas: rng() < 0.12 ? pick(NOTAS) : null,
              derivado_por: rng() < 0.08 ? pick(DERIVADORES) : null,
              created_at: addDays(fecha, -Math.floor(rng() * 9) - 1).toISOString(),
            })
          }
        }
      }
    }
  }

  return { especialidades, profesionales, disponibilidad, pacientes, turnos, excepciones_disponibilidad: excepciones }
}
