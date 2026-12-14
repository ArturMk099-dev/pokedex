import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getPokemonId } from "./utils/getPokemonId";
import type {
  PokemonSort,
  PokemonListItem,
  PokemonListResponse,
  PokemonTypeResponse,
  Pokemon,
} from "./types/pokemon";
import PokemonCard from "./components/PokemonCard";
import Dropdown from "./components/Dropdown";
import "./css/PokemonListPage.css";
const PAGE_SIZE = 20;
function PokemonListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const PageFromUrl = Number(searchParams.get("page") ?? "1");
  const currentPage =
    Number.isSafeInteger(PageFromUrl) && PageFromUrl > 0 ? PageFromUrl : 1;
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const offset = (currentPage - 1) * PAGE_SIZE;
  const search = searchParams.get("search") ?? "";
  const selectedType = searchParams.get("type") ?? "";
  const sortFromUrl = searchParams.get("sort") ?? "";
  const sortOrder: PokemonSort =
    sortFromUrl === "HIGHEST_TO_LOWEST_SORT" ||
    sortFromUrl === "A_Z_SORT" ||
    sortFromUrl === "LOWEST_TO_HIGHEST_SORT" ||
    sortFromUrl === "Z_A_SORT"
      ? sortFromUrl
      : "LOWEST_TO_HIGHEST_SORT";
  const [pokemonTypes, setPokemonTypes] = useState<string[]>([]);
  const [typePokemonItems, setTypePokemonItems] = useState<PokemonListItem[]>(
    [],
  );
  const [loadedType, setLoadedType] = useState("");
  const [allPokemonItems, setAllPokemonItems] = useState<PokemonListItem[]>([]);
  const latestRequestedId = useRef(0);
  function goToPage(page: number, replace = false) {
    const nextParams = new URLSearchParams(searchParams);
    if (page === 1) {
      nextParams.delete("page");
    } else {
      nextParams.set("page", String(page));
    }
    setSearchParams(nextParams, { replace });
  }
  function updateFilter(key: "search" | "type" | "sort", value: string) {
    if(key === "search" && value === search || key === "type" && value === selectedType || key === "sort" && value === sortOrder )return;
    const nextParams = new URLSearchParams(searchParams);

    if (value === "") {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    nextParams.delete("page");
    setSearchParams(nextParams, { replace: key === "search" });
  }
  async function loadPokemons() {
    setIsLoading(true);
    latestRequestedId.current += 1;
    const requestId = latestRequestedId.current;
    setErrorMessage("");
    setPokemons([]);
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
      if (selectedType !== "" && !pokemonTypes.includes(selectedType)){
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("type");
        nextParams.delete("page");
        setSearchParams(nextParams,{replace:true});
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

      const totalPages = Math.max(1, Math.ceil(matchingItems.length / PAGE_SIZE));

      if (currentPage > totalPages) {
        goToPage(totalPages, true);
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
    sortOrder,
    allPokemonItems,
    selectedType,
    typePokemonItems,
    loadedType,
    pokemonTypes
  ]);
  const sourceItems = selectedType === "" ? allPokemonItems : typePokemonItems;
  const matchingItems = sourceItems.filter((pokemon) =>
    pokemon.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const sortedItems = [...matchingItems].sort((a, b) => {
    if (sortOrder === "A_Z_SORT") {
      return a.name.localeCompare(b.name, "en");
    }
    if (sortOrder === "Z_A_SORT") {
      return b.name.localeCompare(a.name, "en");
    }
    if (sortOrder === "HIGHEST_TO_LOWEST_SORT") {
      return getPokemonId(b.url) - getPokemonId(a.url);
    }
    return getPokemonId(a.url) - getPokemonId(b.url);
  });
  const pageItems = sortedItems.slice(offset, offset + PAGE_SIZE);
  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <div>
          <p className="eyebrow">Discover. Collect knowledge. Explore.</p>
          <h1>
            Pokédex<span className="brand-dot">.</span>
          </h1>
          <p className="catalog-description">
            Every Pokémon has a story. Find your favorites and explore what
            makes each one unique.
          </p>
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
              updateFilter("search", event.target.value);
            }}
          />
        </label>
        <Dropdown
          label="Pokémon type"
          value={selectedType}
          options={[
            { value: "", label: "All types" },
            ...pokemonTypes.map((typeName) => ({
              value: typeName,
              label: typeName,
            })),
          ]}
          onChange={(type) => {
            updateFilter("type", type);
          }}
        />
        <Dropdown
          label="Sort by"
          value={sortOrder}
          options={[
            {
              value: "LOWEST_TO_HIGHEST_SORT",
              label: "ID: low to high",
            },
            {
              value: "HIGHEST_TO_LOWEST_SORT",
              label: "ID: high to low",
            },
            {
              value: "A_Z_SORT",
              label: "Name: A–Z",
            },
            {
              value: "Z_A_SORT",
              label: "Name: Z–A",
            },
          ]}
          onChange={(order) => {
            if (
              order === "LOWEST_TO_HIGHEST_SORT" ||
              order === "HIGHEST_TO_LOWEST_SORT" ||
              order === "A_Z_SORT" ||
              order === "Z_A_SORT"
            ) {
              updateFilter("sort", order);
            }
          }}
        />
      </div>

      <div className="collection-heading">
        <h2>Explore the collection</h2>
        <span>
          {isLoading
            ? "Updating…"
            : `${matchingItems.length.toLocaleString("en-US")} Pokémon`}
        </span>
      </div>
      {isLoading && (
        <p className="status-message" role="status">
          Loading Pokémon…
        </p>
      )}
      {errorMessage && (
        <div className="status-box" role="alert">
          <p>{errorMessage}</p>
          <button onClick={loadPokemons}>Try again</button>
        </div>
      )}
      {!isLoading && !errorMessage && matchingItems.length === 0 && (
        <p className="status-box">
          No Pokémon found. Try another name or type.
        </p>
      )}
      <ul className="pokemon-list" aria-label="Pokémon collection">
        {pokemons.map((pokemon) => (
          <li key={pokemon.id}>
            <PokemonCard pokemon={pokemon} />
          </li>
        ))}
      </ul>
      <div className="pagination">
        <button
          type="button"
          disabled={isLoading || offset === 0}
          onClick={() => goToPage(currentPage - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={isLoading || offset + PAGE_SIZE >= matchingItems.length}
          onClick={() => goToPage(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default PokemonListPage;
