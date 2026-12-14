// Switch único del modo demo. Con VITE_DEMO_MODE=true la app usa un backend
// simulado (src/lib/demo/client.js) y no hace ninguna llamada a Supabase.
export const IS_DEMO = import.meta.env.VITE_DEMO_MODE === 'true'

// Toast global del modo demo (lo muestra <DemoBar />).
export function demoToast(mensaje) {
  window.dispatchEvent(new CustomEvent('demo:toast', { detail: mensaje }))
}
