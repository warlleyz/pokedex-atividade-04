package br.com.pokedex.model;

import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("pokemons")
public record Pokemon(@Id Integer id, String name, int hp, int attack, int defense, int specialAttack, int specialDefense, int speed,
                      List<String> types) {}
