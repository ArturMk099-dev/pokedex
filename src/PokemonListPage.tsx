import { useEffect, useRef, useState } from "react";
import type { PokemonListItem,PokemonListResponse,PokemonTypeResponse,Pokemon } from "./types/pokemon";
import PokemonCard from "./components/PokemonCard";
import Dropdown from "./components/Dropdown";
import "./css/PokemonListPage.css";


function PokemonListPage() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [pokemonTypes, setPokemonTypes] = useState<string[]>([]);
  const [typePokemonItems, setTypePokemonItems] = useState<PokemonListItem[]>(
    [],
  );
  const [loadedType, setLoadedType] = useState("");
  const [allPokemonItems, setAllPokemonItems] = useState<PokemonListItem[]>([]);
  const latestRequestedId = useRef(0);
  async function loadPokemons() {
    setIsLoading(true);
    latestRequestedId.current += 1;
    const requestId = latestRequestedId.current;
    setErrorMessage("");
    try {
      if (allPokemonItems.length === 0) {
        const typesResponse = await fetch(
          "https://pokeapi.co/api/v2/type?limit=100",
        );
        if (!typesResponse.ok) {
          throw new Error("Unable to load Pokémon types.");
        }
        const typesData: PokemonListResponse = await typesResponse.json();

        const response = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=1&offset=0",
        );
        if (!response.ok) {
          throw new Error("Unable to load Pokémon data.");
        }
        const data: PokemonListResponse = await response.json();
        const fullListResponse = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${data.count}&offset=0`,
        );
        if (!fullListResponse.ok) {
          throw new Error("Unable to load the full Pokémon list.");
        }
        const fullListData: PokemonListResponse = await fullListResponse.json();
        if (requestId !== latestRequestedId.current) {
          return;
        }
        setPokemonTypes(typesData.results.map((item) => item.name));
        setAllPokemonItems(fullListData.results);
        return;
      }
      if (selectedType !== "" && loadedType !== selectedType) {
        const typeResponse = await fetch(
          `https://pokeapi.co/api/v2/type/${selectedType}`,
        );
        if (!typeResponse.ok) {
          throw new Error("Unable to load Pokémon for the selected type.");
        }
        const typeData: PokemonTypeResponse = await typeResponse.json();
        if (requestId !== latestRequestedId.current) {
          return;
        }
        setTypePokemonItems(typeData.pokemon.map((item) => item.pokemon));
        setLoadedType(selectedType);
        return;
      }

      const detailedPokemons = await Promise.all(
        pageItems.map(async (item) => {
          const detailResponse = await fetch(item.url);
          if (!detailResponse.ok) {
            throw new Error("Unable to load Pokémon details.");
          }
          const details: Pokemon = await detailResponse.json();
          return details;
        }),
      );
      if (requestId !== latestRequestedId.current) {
        return;
      }

      setPokemons(detailedPokemons);
    } catch (error) {
      if (requestId !== latestRequestedId.current) {
        return;
      }

      console.error(error);
      setErrorMessage("Unable to load Pokémon. Please try again.");
    } finally {
      if (requestId === latestRequestedId.current) {
        setIsLoading(false);
      }
    }
  }
  useEffect(() => {
    loadPokemons();
    return () => {
      latestRequestedId.current += 1;
    };
  }, [
    offset,
    search,
    allPokemonItems,
    selectedType,
    typePokemonItems,
    loadedType,
  ]);
  const sourceItems = selectedType === "" ? allPokemonItems : typePokemonItems;
  const matchingItems = sourceItems.filter((pokemon) =>
    pokemon.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const pageItems = matchingItems.slice(offset, offset + 20);
  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <div>
          <p className="eyebrow">Discover. Collect knowledge. Explore.</p>
          <h1>Pokédex<span className="brand-dot">.</span></h1>
          <p className="catalog-description">Every Pokémon has a story. Find your favorites and explore what makes each one unique.</p>
        </div>
        {allPokemonItems.length > 0 && (
          <div className="catalog-count">
            <span className="count-label">In the field guide</span>
            <strong>{allPokemonItems.length.toLocaleString("en-US")}</strong>
            <span>Pokémon to discover</span>
          </div>
        )}
      </header>
      <div className="filters">
        <label>
          Search by name
          <input
            type="search"
            placeholder="Find a Pokémon…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setOffset(0);
            }}
          />
        </label>
        <Dropdown
          label="Pokémon type"
          value={selectedType}
          options={[
            { value: "", label: "All types" },
            ...pokemonTypes.map((typeName) => ({ value: typeName, label: typeName })),
          ]}
          onChange={(type) => {
            setSelectedType(type);
            setOffset(0);
          }}
        />
      </div>
      <div className="collection-heading">
        <h2>Explore the collection</h2>
        <span>{isLoading ? "Updating…" : `${matchingItems.length.toLocaleString("en-US")} Pokémon`}</span>
      </div>
      {isLoading && <p className="status-message" role="status">Loading Pokémon…</p>}
      {errorMessage && (
        <div className="status-box" role="alert">
          <p>{errorMessage}</p>
          <button onClick={loadPokemons}>Try again</button>
        </div>
      )}
      {!isLoading && !errorMessage && matchingItems.length === 0 && (
        <p className="status-box">No Pokémon found. Try another name or type.</p>
      )}
      <ul className="pokemon-list" aria-label="Pokémon collection">
        {pokemons.map((pokemon) => (
          <li key={pokemon.id}><PokemonCard pokemon={pokemon} /></li>
        ))}
      </ul>
      <div className="pagination">
        <button
          type="button"
          disabled={isLoading || offset === 0}
          onClick={() => setOffset((prevOffset) => prevOffset - 20)}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={isLoading || offset + 20 >= matchingItems.length}
          onClick={() => setOffset((prevOffset) => prevOffset + 20)}
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default PokemonListPage;
