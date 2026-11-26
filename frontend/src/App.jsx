
import { useEffect, useState } from 'react'
import PokemonCatalog from './components/catalog/PokemonCatalog.jsx'
import PokemonDetails from './components/details/PokemonDetails.jsx'
import TrainerList from './components/trainers/TrainerList.jsx'
import PokemonComparison from './components/comparison/PokemonComparison.jsx'
import { api, toDisplayPokemon } from './api.js'
import PokemonForm from './components/PokemonForm.jsx'
import './App.css'

const navigation = [
  { id: 'home', label: 'Início', icon: 'home' },
  { id: 'pokemon', label: 'Pokémon', icon: 'pokemon' },
  { id: 'trainers', label: 'Treinadores', icon: 'trainers' },
  { id: 'comparison', label: 'Comparador', icon: 'comparison' },
]

function getInitialTheme() {
  try {
    const saved =
      localStorage.getItem('pokedex-theme') ??
      localStorage.getItem('pokebox-theme')

    return saved === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

function Icon({ name }) {
  const icons = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9" />
        <path d="M9 20v-7h6v7" />
      </>
    ),
    pokemon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    trainers: (
      <>
        <circle cx="12" cy="8" r="3" />
        <path d="M5 20c0-4 3-7 7-7s7 3 7 7" />
        <circle cx="12" cy="12" r="10" />
      </>
    ),
    comparison: (
      <>
        <path d="M4 7h16" />
        <path d="m16 3 4 4-4 4" />
        <path d="M20 17H4" />
        <path d="m8 13-4 4 4 4" />
      </>
    ),
    theme: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M19.07 4.93l-1.42 1.42M6.35 17.65l-1.42 1.42" />
      </>
    ),
    moon: (
      <path d="M20.5 14.5A9 9 0 0 1 9.5 3.5 9 9 0 1 0 20.5 14.5Z" />
    ),
    back: (
      <>
        <path d="m12 19-7-7 7-7" />
        <path d="M5 12h14" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
  }

  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name] ?? icons.pokemon}
    </svg>
  )
}

function HomeScreen({ onNavigate, pokemon, trainers }) {
  const features = [
    {
      id: 'pokemon',
      title: 'Explorar Pokémon',
      description: 'Catálogo, pesquisa, filtros e favoritos',
    },
    {
      id: 'trainers',
      title: 'Treinadores',
      description: 'Perfis, insígnias e equipes',
    },
    {
      id: 'comparison',
      title: 'Comparador',
      description: 'Compare os atributos de dois Pokémon',
    },
  ]

  return (
    <section className="pd-home" aria-labelledby="pd-home-title">
      <div className="pd-home-intro">
        <span className="pd-eyebrow">
          SUA JORNADA COMEÇA AQUI
        </span>

        <h2 id="pd-home-title">
          Explore o universo
          <span> Pokémon.</span>
        </h2>

        <p>
          Consulte espécies, conheça treinadores e compare
          atributos em um único dispositivo.
        </p>

        <div className="pd-home-summary">
          <div>
            <strong>{pokemon.length}</strong>
            <span>Pokémon</span>
          </div>

          <div>
            <strong>{trainers.length}</strong>
            <span>Treinadores</span>
          </div>
        </div>
      </div>

      <div className="pd-home-features">
        {features.map((feature, index) => (
          <button
            key={feature.id}
            type="button"
            className={`pd-feature ${index === 0 ? 'pd-feature-primary' : ''
              }`}
            onClick={() => onNavigate(feature.id)}
          >
            <span className="pd-feature-icon">
              <Icon name={feature.id} />
            </span>

            <span className="pd-feature-copy">
              <strong>{feature.title}</strong>
              <small>{feature.description}</small>
            </span>

            <span
              className="pd-feature-arrow"
              aria-hidden="true"
            >
              <Icon name="arrow" />
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [page, setPage] = useState('home')
  const [selectedId, setSelectedId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [data, setData] = useState(null)

  const pokemon = data?.pokemon ?? []
  const trainers = data?.trainers ?? []
  const types = data?.types ?? []
  const selectedPokemon = detail?.pokemon

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }
    Promise.all([
      api('/pokemons', options),
      api('/trainers', options),
      api('/types', options),
    ]).then(([pokemon, trainers, types]) => {
      setData({ pokemon: pokemon.map(toDisplayPokemon), trainers, types })
    }).catch((error) => {
      if (!controller.signal.aborted) setError(error.message)
    })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    if (selectedId === null) return
    const controller = new AbortController()
    api('/pokemons/' + selectedId, { signal: controller.signal })
      .then((result) => setDetail({ pokemon: toDisplayPokemon(result) }))
      .catch((error) => {
        if (!controller.signal.aborted) setDetail({ error: error.message })
      })
    return () => controller.abort()
  }, [selectedId])

  useEffect(() => {
    document.documentElement.dataset.theme = theme

    try {
      localStorage.setItem('pokedex-theme', theme)
    } catch {
      // O tema continua ativo durante a sessão.
    }
  }, [theme])

  function navigate(nextPage) {
    setSelectedId(null)
    setDetail(null)
    setForm(null)
    setActionError('')
    setPage(nextPage)
  }

  function openPokemon(item) {
    setDetail(null)
    setActionError('')
    setSelectedId(item.id)
  }

  function goBack() {
    if (form) {
      setForm(null)
      return
    }
    navigate(selectedId === null ? 'home' : 'pokemon')
  }

  async function savePokemon(values) {
    const editing = Boolean(form.pokemon)
    const route = editing ? '/pokemons/' + form.pokemon.id : '/pokemons'
    const result = await api(route, {
      method: editing ? 'PUT' : 'POST',
      body: JSON.stringify(values),
    })
    const saved = toDisplayPokemon(result)
    setData((previous) => ({
      ...previous,
      pokemon: [...previous.pokemon.filter((item) => item.id !== saved.id), saved]
        .sort((first, second) => first.id - second.id),
    }))
    if (editing) setDetail({ pokemon: saved })
    setForm(null)
  }

  async function deletePokemon() {
    if (!window.confirm('Excluir ' + selectedPokemon.name + '?')) return
    setBusy(true)
    setActionError('')
    try {
      const id = selectedPokemon.id
      await api('/pokemons/' + id, { method: 'DELETE' })
      setData((previous) => ({
        ...previous,
        pokemon: previous.pokemon.filter((item) => item.id !== id),
      }))
      navigate('pokemon')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusy(false)
    }
  }

  function toggleTheme() {
    setTheme((current) =>
      current === 'dark' ? 'light' : 'dark'
    )
  }

  function renderPage() {
    if (error) {
      return (
        <div className="pd-crud" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => { setError(''); setAttempt(attempt + 1) }}>
            Tentar novamente
          </button>
        </div>
      )
    }
    if (!data) return <p role="status">Carregando Pokédex…</p>

    switch (page) {
      case 'home':
        return <HomeScreen onNavigate={navigate} pokemon={pokemon} trainers={trainers} />

      case 'pokemon':
        if (form) {
          return <PokemonForm pokemon={form.pokemon} types={types} onSave={savePokemon}
            onCancel={() => setForm(null)} onBusy={setBusy} />
        }
        if (selectedId !== null) {
          if (detail?.error) return <p role="alert">{detail.error}</p>
          if (!selectedPokemon) return <p role="status">Carregando detalhes…</p>
          return (
            <>
              <div className="pd-crud pd-crud-actions">
                <button type="button" disabled={busy} onClick={() => { setActionError(''); setForm({ pokemon: selectedPokemon }) }}>
                  Editar Pokémon
                </button>
                <button type="button" disabled={busy} onClick={deletePokemon}>Excluir Pokémon</button>
              </div>
              {actionError && <p role="alert">{actionError}</p>}
              <PokemonDetails pokemon={selectedPokemon} />
            </>
          )
        }
        return (
          <>
            <div className="pd-crud pd-crud-actions">
              <button type="button" onClick={() => setForm({})}>Cadastrar Pokémon</button>
            </div>
            <PokemonCatalog pokemon={pokemon} types={types} onSelectPokemon={openPokemon} />
          </>
        )

      case 'trainers':
        return (
          <TrainerList
            trainers={trainers}
            pokemon={pokemon}
          />
        )

      case 'comparison':
        return <PokemonComparison pokemon={pokemon} />

      default:
        return <HomeScreen onNavigate={navigate} pokemon={pokemon} trainers={trainers} />
    }
  }

  return (
    <div className="pd-environment">
      <main
        className="pd-device"
        aria-label="Pokédex interativa"
      >
        <header className="pd-hardware-header">
          <div className="pd-hardware-lights" aria-hidden="true">
            <span className="pd-light-main" />
            <span className="pd-light pd-light-red" />
            <span className="pd-light pd-light-yellow" />
            <span className="pd-light pd-light-green" />
          </div>

          <div className="pd-brand">
            <span>POKÉMON DATABASE SYSTEM</span>
            <h1>POKÉDEX</h1>
          </div>

          <span className="pd-model">PX-01</span>
        </header>

        <div className="pd-display-frame">
          <section
            className="pd-display"
            aria-label="Tela da Pokédex"
          >
            <nav
              className="pd-navigation"
              aria-label="Navegação principal"
            >
              {navigation.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    page === item.id
                      ? 'pd-navigation-active'
                      : ''
                  }
                  aria-current={
                    page === item.id ? 'page' : undefined
                  }
                  disabled={busy}
                  onClick={() => navigate(item.id)}
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div
              className={`pd-page-content ${page === 'home' ? 'pd-page-home' : ''
                }`}
            >
              {renderPage()}
            </div>
          </section>
        </div>

        <footer className="pd-hardware-footer">
          <div className="pd-speaker" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} />
            ))}
          </div>

          <div className="pd-physical-controls">
            {page !== 'home' && (
              <button
                type="button"
                className="pd-physical-button"
                disabled={busy}
                onClick={goBack}
                aria-label={
                  selectedId !== null
                    ? 'Voltar ao catálogo'
                    : 'Voltar ao início'
                }
                title={
                  selectedId !== null
                    ? 'Voltar ao catálogo'
                    : 'Voltar ao início'
                }
              >
                <Icon name={selectedId !== null ? 'back' : 'home'} />
              </button>
            )}

            <button
              type="button"
              className="pd-physical-button pd-theme-control"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Ativar tema claro'
                  : 'Ativar tema escuro'
              }
              aria-pressed={theme === 'light'}
              title="Alternar tema"
            >
              <Icon name={theme === 'dark' ? 'theme' : 'moon'} />
            </button>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App
