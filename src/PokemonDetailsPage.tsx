import { Link, useParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import type { PokemonDetails } from "./types/pokemon";
import PokemonStats from "./components/PokemonStats";
import NotFoundPage from "./NotFoundPage";
import PokemonEvolution from "./components/PokemonEvolution";
import "./css/PokemonDetailsPage.css";
function PokemondetailsPage() {
  const { id } = useParams();
  const [pokemon, setPokemon] = useState<PokemonDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const latestRequestedId = useRef(0);
  async function loadPokemon() {
    latestRequestedId.current += 1;
    const requestId = latestRequestedId.current;
    setIsLoading(true);
    setErrorMessage("");
    setPokemon(null);
    setIsNotFound(false);
    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
      if (requestId !== latestRequestedId.current) return;
      if (response.status === 404) {
        setIsNotFound(true);
        return;
      }
      if (!response.ok) {
        throw new Error("Unable to load Pokémon details.");
      }
      const data: PokemonDetails = await response.json();
      if (requestId !== latestRequestedId.current) {
        return;
      }
      setPokemon(data);
    } catch (error) {
      if (requestId !== latestRequestedId.current) {
        return;
      }
      console.error(error);
      setErrorMessage("Unable to load Pokémon details. Please try again.");
    } finally {
      if (latestRequestedId.current === requestId) {
        setIsLoading(false);
      }
    }
  }
  useEffect(() => {
    loadPokemon();
    return () => {
      latestRequestedId.current += 1;
    };
  }, [id]);
  if (isNotFound === true) {
    return <NotFoundPage />;
  }
  return (
    <main className="details-page">
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span>
        Back to Pokémon list
      </Link>
      {isLoading && (
        <p className="status-message" role="status">
          Loading Pokémon…
        </p>
      )}
      {errorMessage && (
        <div className="status-box" role="alert">
          <p>{errorMessage}</p>
          <button type="button" onClick={loadPokemon}>
            Try again
          </button>
        </div>
      )}
      {pokemon && (
        <section
          className="details-card"
          data-type={pokemon.types[0]?.type.name}
        >
          <header className="details-header">
            <div>
              <p className="eyebrow">Inside the field guide</p>
              <h1>{pokemon.name}</h1>
            </div>
            <span className="details-number">
              No. {String(pokemon.id).padStart(3, "0")}
            </span>
          </header>
          <div className="details-layout">
            <div className="details-overview">
              <div className="details-artwork">
                {pokemon.sprites.front_default ? (
                  <img
                    className="details-image"
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    width="256"
                    height="256"
                  />
                ) : (
                  <span className="missing-image">Image unavailable</span>
                )}
                <span className="artwork-caption">A closer look</span>
              </div>
              <dl className="details-facts">
                <div>
                  <dt>Height</dt>
                  <dd>
                    {pokemon.height / 10}
                    <span className="fact-unit"> m</span>
                  </dd>
                </div>
                <div>
                  <dt>Weight</dt>
                  <dd>
                    {pokemon.weight / 10}
                    <span className="fact-unit"> kg</span>
                  </dd>
                </div>
                <div>
                  <dt>Types</dt>
                  <dd className="type-list">
                    {pokemon.types.map((item) => (
                      <span
                        className="type-badge"
                        data-type={item.type.name}
                        key={item.type.name}
                      >
                        {item.type.name}
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt>Abilities</dt>
                  <dd className="ability-list">
                    {pokemon.abilities.map((item) => (
                      <span key={item.ability.name}>
                        {item.ability.name.replaceAll("-", " ")}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
            <PokemonStats stats={pokemon.stats} />
          </div>
          <PokemonEvolution speciesUrl={pokemon.species.url} />
        </section>
      )}
    </main>
  );
}

export default PokemondetailsPage;
