import type { PokemonDetails } from "../types/pokemon";
import "../css/PokemonStats.css";

type PokemonStatsProps = {
  stats: PokemonDetails["stats"];
};

const statLabels: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Attack",
  "special-defense": "Sp. Defense",
  speed: "Speed",
};

function PokemonStats(props: PokemonStatsProps) {
  const stats = props.stats;
  const total = stats.reduce((sum, item) => sum + item.base_stat, 0);

  return (
    <section className="stats-panel" aria-labelledby="stats-heading">
      <div className="stats-heading">
        <div>
          <p className="eyebrow">Performance profile</p>
          <h2 id="stats-heading">Base stats</h2>
        </div>
        <div className="stats-total">
          <span>Total</span>
          <strong>{total}</strong>
        </div>
      </div>
      <ul className="pokemon-stats">
        {stats.map((item) => {
          const label =
            statLabels[item.stat.name] ?? item.stat.name.replaceAll("-", " ");
          const value = Math.min(255, Math.max(0, item.base_stat));
          return (
            <li key={item.stat.name} data-stat={item.stat.name}>
              <div className="stat-caption">
                <span>{label}</span>
                <strong>{item.base_stat}</strong>
              </div>
              <div
                className="stat-track"
                role="meter"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={255}
                aria-valuenow={value}
              >
                <span
                  className="stat-fill"
                  style={{ width: `${(value / 255) * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="stats-note">Individual base values on a 0–255 scale.</p>
    </section>
  );
}

export default PokemonStats;
