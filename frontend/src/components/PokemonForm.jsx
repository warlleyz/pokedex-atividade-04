import { useState } from 'react'
import { STAT_FIELDS } from './pokemon.js'

export default function PokemonForm({ pokemon, types, onSave, onCancel, onBusy }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const selectedTypes = fields.getAll('types')
    if (selectedTypes.length > 2) {
      setError('Selecione até dois tipos.')
      return
    }

    const values = {
      id: pokemon?.id ?? Number(fields.get('id')),
      name: fields.get('name').trim(),
      types: selectedTypes,
    }
    for (const { key } of STAT_FIELDS) values[key] = Number(fields.get(key))

    setError('')
    setSaving(true)
    onBusy(true)
    try {
      await onSave(values)
    } catch (error) {
      setError(error.message)
    } finally {
      onBusy(false)
      setSaving(false)
    }
  }

  return (
    <form className="pd-crud pd-crud-form" onSubmit={submit}>
      <h2>{pokemon ? 'Editar Pokémon' : 'Cadastrar Pokémon'}</h2>
      <div className="pd-crud-grid">
        <label>
          Número
          <input name="id" type="number" min="1" max="2147483647"
            required defaultValue={pokemon?.id} readOnly={Boolean(pokemon)} />
        </label>
        <label>
          Nome
          <input name="name" maxLength="80" required defaultValue={pokemon?.name} />
        </label>
        {STAT_FIELDS.map(({ key, label }) => (
          <label key={key}>
            {label}
            <input name={key} type="number" min="0" max="255" required defaultValue={pokemon?.[key]} />
          </label>
        ))}
      </div>
      <fieldset>
        <legend>Tipos (até dois)</legend>
        <div className="pd-crud-grid">
          {types.map(({ id, name }) => (
            <label key={id}>
              <input name="types" type="checkbox" value={name}
                defaultChecked={pokemon?.types.some((type) => type.name === name)} />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div className="pd-crud-actions">
        <button type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
        <button type="button" disabled={saving} onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}
