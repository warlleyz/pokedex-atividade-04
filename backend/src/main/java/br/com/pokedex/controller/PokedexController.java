package br.com.pokedex.controller;

import br.com.pokedex.model.Pokemon;
import br.com.pokedex.model.PokemonType;
import br.com.pokedex.model.Trainer;
import br.com.pokedex.service.PokemonService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "${pokedex.frontend-origin}")
public class PokedexController {
    private final PokemonService service;
    private final MongoTemplate mongo;

    public PokedexController(PokemonService service, MongoTemplate mongo) {
        this.service = service;
        this.mongo = mongo;
    }

    @GetMapping("/pokemons")
    public List<Pokemon> list() {
        return service.list();
    }

    @GetMapping("/pokemons/{id}")
    public Pokemon get(@PathVariable int id) {
        return service.get(id);
    }

    @PostMapping("/pokemons")
    public ResponseEntity<Pokemon> create(@Valid @RequestBody PokemonInput input) {
        Pokemon pokemon = service.create(input);
        return ResponseEntity.created(URI.create("/api/pokemons/" + pokemon.id())).body(pokemon);
    }

    @PutMapping("/pokemons/{id}")
    public Pokemon update(@PathVariable int id, @Valid @RequestBody PokemonInput input) {
        return service.update(id, input);
    }

    @DeleteMapping("/pokemons/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable int id) {
        service.delete(id);
    }

    @GetMapping("/types")
    public List<PokemonType> types() {
        return mongo.find(new Query().with(Sort.by("name")), PokemonType.class);
    }

    @GetMapping("/trainers")
    public List<Trainer> trainers() {
        return mongo.find(new Query().with(Sort.by("id")), Trainer.class);
    }
}
