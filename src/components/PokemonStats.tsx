import type { PokemonDetails } from "../types/pokemon";

type PokemonStatsProps = {
  stats: PokemonDetails["stats"];
};

function PokemonStats(props: PokemonStatsProps) {
  const stats = props.stats;
  return (
    <ul className="pokemon-stats">
      {stats.map((item) => (
        <li key={item.stat.name}>
          <label>
            <span className="stat-caption">
              <span>{item.stat.name}</span>
              <strong>{item.base_stat}</strong>
            </span>
            <meter min={0} max={255} value={item.base_stat} />
          </label>
        </li>
      ))}
    </ul>
  );
}

export default PokemonStats;
