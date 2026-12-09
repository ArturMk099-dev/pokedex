export type PokemonListItem = {
  name: string;
  url: string;
};
export type PokemonListResponse = {
  count: number;
  results: PokemonListItem[];
  next: string | null;
};
export type PokemonTypeResponse = {
  pokemon: {
    pokemon: PokemonListItem;
  }[];
};
export type Pokemon = {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
  };
  types: {
    type: {
      name: string;
    };
  }[];
};
export type PokemonDetails = {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: {
    type: {
      name: string;
    };
  }[];
  abilities: {
    ability: {
      name: string;
    };
  }[];
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
  sprites: {
    front_default: string | null;
  };
};