import type { EvolutionNode } from "../types/pokemon";
import { Link } from "react-router-dom";
import { getPokemonId } from "../utils/getPokemonId";
type EvolutionBranchProps = {
  node: EvolutionNode;
  currentSpeciesUrl: string;
};

function EvolutionBranch(props: EvolutionBranchProps) {
  const node = props.node;
  const pokemonId = getPokemonId(node.species.url)
  return (
    <li className="evolution-node">
      <Link to={`/pokemon/${pokemonId}`} className="evolution-pokemon">
        <img
          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`}
          alt=""
          className="evolution-image"
          width={96}
          height={96}
          loading="lazy"
        />
        <span>{node.species.name}</span>
        {node.species.url === props.currentSpeciesUrl && <small>Current</small>}
      </Link>
      {node.evolves_to.length > 0 && (
        <ul className="evolution-children">
          {node.evolves_to.map((nextNode) => (
            <EvolutionBranch
              key={nextNode.species.url}
              node={nextNode}
              currentSpeciesUrl={props.currentSpeciesUrl}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default EvolutionBranch;
