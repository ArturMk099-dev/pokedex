import { useRef, useState, useEffect } from "react";
import "../css/PokemonEvolution.css";
import type {
  EvolutionNode,
  PokemonSpeciesResponse,
  EvolutionChainResponse,
} from "../types/pokemon";
import EvolutionBranch from "./EvolutionBranch";

type PokemonEvolutionProps = {
  speciesUrl: string;
};

function PokemonEvolution(props: PokemonEvolutionProps) {
  const speciesUrl = props.speciesUrl;
  const [chain, setChain] = useState<EvolutionNode | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const latestRequestedId = useRef(0);
  async function loadEvolution() {
    latestRequestedId.current += 1;
    const requestId = latestRequestedId.current;
    setIsLoading(true);
    setErrorMessage("");
    setChain(null);
    try {
      const speciesResponse = await fetch(speciesUrl);
      if (!speciesResponse.ok) {
        throw new Error("Unable to load evolution.");
      }
      const speciesData: PokemonSpeciesResponse = await speciesResponse.json();
      if (requestId !== latestRequestedId.current) return;
      const chainResponse = await fetch(speciesData.evolution_chain.url);
      if (!chainResponse.ok) {
        throw new Error("Unable to load evolution chain.");
      }
      const chainData: EvolutionChainResponse = await chainResponse.json();
      if (requestId !== latestRequestedId.current) return;
      setChain(chainData.chain);
    } catch (error) {
      if (requestId !== latestRequestedId.current) return;
      console.error(error);
      setErrorMessage("Unable to load evolution. Please try again.");
    } finally {
      if (requestId === latestRequestedId.current) {
        setIsLoading(false);
      }
    }
  }
  useEffect(() => {
    loadEvolution();
    return () => {
      latestRequestedId.current += 1;
    };
  }, [speciesUrl]);
  return (
    <section className="evolution-panel">
      <h2>Evolution chain</h2>
      {isLoading === true && (
        <p className="status-message" role="status">
          Loading evolution…
        </p>
      )}
      {errorMessage !== "" && (
        <div className="status-box" role="alert">
          <p>{errorMessage}</p>
          <button type="button" onClick={loadEvolution}>
            Try again
          </button>
        </div>
      )}
      {chain && (
        <ul className="evolution-tree">
          <EvolutionBranch node={chain} currentSpeciesUrl={speciesUrl} />
        </ul>
      )}
    </section>
  );
}
export default PokemonEvolution;
