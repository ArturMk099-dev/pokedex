export function getPokemonId(url: string) {
  const parts = url.split("/").filter((part) => part !== "");
  return Number(parts[parts.length - 1]);
}