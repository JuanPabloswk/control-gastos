/** Pide al navegador no borrar datos al poco espacio (mejor comportamiento en PWA instalada). */
export async function solicitarAlmacenamientoPersistente(): Promise<boolean> {
  try {
    const storage = navigator.storage
    if (!storage?.persist) return false
    if (storage.persisted && (await storage.persisted())) return true
    return await storage.persist()
  } catch {
    return false
  }
}