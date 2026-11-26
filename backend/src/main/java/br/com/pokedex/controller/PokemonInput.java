package br.com.pokedex.controller;

import java.util.List;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PokemonInput(
        @Min(1) Integer id,
        @NotBlank @Size(max = 80) String name,
        @NotNull @Min(0) @Max(255) Integer hp,
        @NotNull @Min(0) @Max(255) Integer attack,
        @NotNull @Min(0) @Max(255) Integer defense,
        @NotNull @Min(0) @Max(255) Integer specialAttack,
        @NotNull @Min(0) @Max(255) Integer specialDefense,
        @NotNull @Min(0) @Max(255) Integer speed,
        @NotNull @Size(max = 2) List<@NotBlank String> types) {}
