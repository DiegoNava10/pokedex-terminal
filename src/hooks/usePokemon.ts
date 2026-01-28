import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export interface PokemonData {
  id: number;
  name: string;
  height: number; 
  weight: number;
  sprites: { other: { 'official-artwork': { front_default: string; front_shiny: string; } } };
  moves: { 
    move: { name: string; url: string };
    version_group_details: { level_learned_at: number; move_learn_method: { name: string } }[];
  }[];
  stats: { base_stat: number; stat: { name: string } }[];
  types: { type: { name: string } }[];
}

export const usePokemon = (id: number | string) => {
  return useQuery<PokemonData>({
    queryKey: ['pokemon', id],
    queryFn: async () => {
      // Usamos el ID o nombre en minúsculas para evitar errores de la API
      const searchParam = id.toString().toLowerCase().trim();
      const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${searchParam}`);
      return data;
    },
    // Esto evita que la app intente recargar si fallas al escribir un nombre
    retry: false,
    staleTime: 1000 * 60 * 5, // Cache por 5 minutos
  });
};