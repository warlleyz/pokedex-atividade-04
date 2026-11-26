# Pokédex — Atividade 04

Continuação da [Pokédex da Atividade 03](https://github.com/warlleyz/Pokedex). O React consulta a API Spring Boot e as alterações ficam no MongoDB. O catálogo mantém pesquisa por nome ou número, filtros, favoritos, detalhes e comparação. A tela de treinadores consulta as equipes cadastradas no banco.

## Como executar

Você precisa de Java 17 ou superior, Maven 3.6.3 ou superior, Node.js 22.12 ou superior, npm e MongoDB. Use uma base dedicada chamada `pokedex`.

Para MongoDB local, inicie o serviço na porta 27017. Com Docker, é possível iniciar uma instância de desenvolvimento:

```sh
docker run -d --name pokedex-mongo -p 127.0.0.1:27017:27017 -v pokedex-data:/data/db mongo:8
```

Para o MongoDB Atlas, crie um usuário de banco com acesso à base `pokedex`, permita o IP do seu computador e configure a URI na variável `MONGODB_URI`. Inclua `/pokedex` na URI antes dos parâmetros de consulta. Mantenha a URI com credenciais apenas no ambiente local.

### Backend e carga inicial

Em PowerShell, na raiz do repositório:

```powershell
cd backend
# Para o Atlas, configure $env:MONGODB_URI neste terminal.
$env:POKEDEX_SEED = 'true'
mvn spring-boot:run
```

Em Bash, use `POKEDEX_SEED=true mvn spring-boot:run` dentro de `backend`.

A carga inicial lê os documentos convertidos de `Script_Pokedex.sql` em `backend/src/main/resources/pokedex-seed.json`. São 151 Pokémon, 18 tipos e 12 treinadores. Mew fica com a lista de tipos vazia porque o SQL não traz essa relação. As equipes preservam a ordem e as repetições do SQL.

Depois da primeira execução, retire a variável com `Remove-Item Env:POKEDEX_SEED` no PowerShell e reinicie o backend normalmente. Quando habilitada novamente, a carga insere os registros originais ausentes, incluindo Pokémon excluídos, e preserva os registros que já existem.

### Frontend

Em outro terminal, na raiz do repositório:

```sh
cd frontend
npm ci
npm run dev
```

Abra `http://localhost:5173`. A API usa `http://localhost:8080` por padrão. Para mudar os endereços, configure `VITE_API_URL` no ambiente do frontend e `FRONTEND_ORIGIN` no ambiente do backend.

## API

| Método | Rota | Retorno |
| --- | --- | --- |
| GET | `/api/pokemons` | Catálogo |
| GET | `/api/pokemons/{id}` | Pokémon pelo número |
| POST | `/api/pokemons` | Cadastro com status 201 |
| PUT | `/api/pokemons/{id}` | Pokémon atualizado |
| DELETE | `/api/pokemons/{id}` | Status 204 |
| GET | `/api/types` | Tipos do catálogo |
| GET | `/api/trainers` | Treinadores, insígnias e IDs das equipes |

Exemplo de corpo para cadastro ou atualização:

```json
{
  "id": 152,
  "name": "Chikorita",
  "hp": 45,
  "attack": 49,
  "defense": 65,
  "specialAttack": 49,
  "specialDefense": 65,
  "speed": 45,
  "types": ["Grass"]
}
```

No catálogo, clique em **Cadastrar Pokémon** para testar o cadastro. Abra o Pokémon cadastrado para editar ou excluir. Recarregue a página após cada operação para conferir a persistência.

[Enunciado da Atividade 04](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/ATIVIDADES/ATIVIDADE%2004.md)
