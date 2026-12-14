import type { Pokemon } from "../types/pokemon";
import { Link } from "react-router-dom";
import "../css/PokemonCard.css";

type PokemonCardProps = {
  pokemon: Pokemon;
};

function PokemonCard(props: PokemonCardProps) {
  const pokemon = props.pokemon;
  return (
    <Link
      to={`/pokemon/${pokemon.id}`}
      className="pokemon-card"
      data-type={pokemon.types[0]?.type.name}
    >
      <div className="card-top">
        <span className="card-number">
          #{String(pokemon.id).padStart(3, "0")}
        </span>
        <span className="card-arrow" aria-hidden="true">
          ↗
        </span>
      </div>
      <div className="card-artwork">
        {pokemon.sprites.front_default ? (
          <img
            src={pokemon.sprites.front_default}
            alt={pokemon.name}
            width="144"
            height="144"
          />
        ) : (
          <span className="missing-image">Image unavailable</span>
        )}
      </div>
      <h3 className="card-name">{pokemon.name}</h3>
      <div className="type-list">
        {pokemon.types.map((item) => (
          <span
            className="type-badge"
            data-type={item.type.name}
            key={item.type.name}
          >
            {item.type.name}
          </span>
        ))}
      </div>
    </Link>
  );
}

export default PokemonCard;
