import PokemonListPage from "./PokemonListPage";
import { Link, Routes, Route } from "react-router-dom";
import PokemondetailsPage from "./PokemonDetailsPage";
import NotFoundPage from "./NotFoundPage";
function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Pokédex home">
          <img src="/favicon.svg" width="32" height="32" alt="" />
          <span>
            Pokédex<span className="brand-dot">.</span>
          </span>
        </Link>
        <span className="site-caption">The Pokémon field guide</span>
      </header>
      <Routes>
        <Route path="/" element={<PokemonListPage />} />
        <Route path="/pokemon/:id" element={<PokemondetailsPage />} />
        <Route path="*" element={<NotFoundPage/>}/>
      </Routes>
      <footer className="site-footer">
        <span>A little curiosity. A whole world of Pokémon.</span>
        <span>
          Data from <a href="https://pokeapi.co/">PokéAPI</a>
        </span>
      </footer>
    </>
  );
}

export default App;
