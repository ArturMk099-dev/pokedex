import type { Pokemon } from "../types/pokemon";
import { Link } from "react-router-dom";

type PokemonCardProps = {
  pokemon: Pokemon;
};

function PokemonCard(props: PokemonCardProps) {
  const pokemon = props.pokemon;
  return (
    <Link to={`/pokemon/${pokemon.id}`} className="pokemon-card">
      {pokemon.sprites.front_default && (
        <img src={pokemon.sprites.front_default} alt={pokemon.name} />
      )}
      <p>
        #{pokemon.id} {pokemon.name}
      </p>
      <p>{pokemon.types.map((item) => item.type.name).join(", ")}</p>
    </Link>
  );
}
export default PokemonCard;
