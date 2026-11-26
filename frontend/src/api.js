const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')

export async function api(path, options) {
  let response
  try {
    response = await fetch(baseUrl + '/api' + path, {
      ...options,
      headers: options?.body ? { 'Content-Type': 'application/json' } : undefined,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Não foi possível conectar à API da Pokédex.', { cause: error })
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    throw new Error(problem?.detail || 'A operação falhou (HTTP ' + response.status + ').')
  }
  return response.status === 204 ? null : response.json()
}

export function toDisplayPokemon(pokemon) {
  return { ...pokemon, types: pokemon.types.map((name) => ({ name })) }
}
