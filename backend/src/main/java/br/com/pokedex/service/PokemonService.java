package br.com.pokedex.service;

import br.com.pokedex.controller.PokemonInput;
import br.com.pokedex.model.Pokemon;
import br.com.pokedex.model.PokemonType;
import br.com.pokedex.repository.PokemonRepository;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PokemonService {
    private final PokemonRepository repository;
    private final MongoTemplate mongo;

    public PokemonService(PokemonRepository repository, MongoTemplate mongo) {
        this.repository = repository;
        this.mongo = mongo;
    }

    public List<Pokemon> list() {
        return repository.findAll(Sort.by("id"));
    }

    public Pokemon get(int id) {
        return repository.findById(id).orElseThrow(this::missing);
    }

    public Pokemon create(PokemonInput input) {
        if (input.id() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o número do Pokémon.");
        }
        try {
            return repository.insert(toPokemon(input.id(), input));
        } catch (DuplicateKeyException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um Pokémon com esse número.");
        }
    }

    public Pokemon update(int id, PokemonInput input) {
        if (input.id() != null && input.id() != id) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O número do Pokémon não pode ser alterado.");
        }
        Pokemon pokemon = toPokemon(id, input);
        Update fields = new Update()
                .set("name", pokemon.name())
                .set("hp", pokemon.hp())
                .set("attack", pokemon.attack())
                .set("defense", pokemon.defense())
                .set("specialAttack", pokemon.specialAttack())
                .set("specialDefense", pokemon.specialDefense())
                .set("speed", pokemon.speed())
                .set("types", pokemon.types());
        if (mongo.findAndModify(byId(id), fields, Pokemon.class) == null) {
            throw missing();
        }
        return pokemon;
    }

    public void delete(int id) {
        if (mongo.findAndRemove(byId(id), Pokemon.class) == null) {
            throw missing();
        }
    }

    private Pokemon toPokemon(int id, PokemonInput input) {
        List<String> types = input.types().stream().map(String::strip).distinct().toList();
        List<String> available = mongo.findAll(PokemonType.class).stream().map(PokemonType::name).toList();
        if (!available.containsAll(types)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione tipos cadastrados.");
        }
        return new Pokemon(id, input.name().strip(), input.hp(), input.attack(), input.defense(),
                input.specialAttack(), input.specialDefense(), input.speed(), types);
    }

    private Query byId(int id) {
        return Query.query(Criteria.where("_id").is(id));
    }

    private ResponseStatusException missing() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Pokémon não encontrado.");
    }
}
