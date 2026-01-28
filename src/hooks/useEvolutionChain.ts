import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// 1. Definimos las interfaces según el contrato de la API
interface EvolutionSpecies {
  name: string;
  url: string;
}

interface EvolutionLink {
  species: EvolutionSpecies;
  evolves_to: EvolutionLink[]; // Estructura recursiva
}

interface EvolutionChainResponse {
  chain: EvolutionLink;
}

interface EvoSummary {
  name: string;
  id: number;
  image: string;
}

// 2. Función recursiva con tipado fuerte
const getEvolutions = (chain: EvolutionLink): string[] => {
  let evos: string[] = [chain.species.name];
  
  if (chain.evolves_to.length > 0) {
    chain.evolves_to.forEach((next: EvolutionLink) => {
      evos = evos.concat(getEvolutions(next));
    });
  }
  return evos;
};

export const useEvolutionChain = (pokemonName: string | undefined) => {
  return useQuery<EvoSummary[]>({
    queryKey: ['evolution', pokemonName],
    enabled: !!pokemonName,
    queryFn: async () => {
      // Obtener la especie
      const speciesRes = await axios.get(`https://pokeapi.co/api/v2/pokemon-species/${pokemonName}`);
      const evolutionUrl: string = speciesRes.data.evolution_chain.url;
      
      // Obtener la cadena con la interfaz definida
      const evoRes = await axios.get<EvolutionChainResponse>(evolutionUrl);
      const names = getEvolutions(evoRes.data.chain);

      // Obtener los datos de cada Pokémon en la cadena
      const pokemonData = await Promise.all(
        names.map(name => axios.get(`https://pokeapi.co/api/v2/pokemon/${name}`))
      );

      return pokemonData.map(res => ({
        name: res.data.name,
        id: res.data.id,
        image: res.data.sprites.front_default || ''
      }));
    }
  });
};