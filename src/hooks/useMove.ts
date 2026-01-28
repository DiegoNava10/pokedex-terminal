import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export const useMove = (moveUrl: string | undefined) => {
  return useQuery({
    queryKey: ['move', moveUrl],
    enabled: !!moveUrl,
    queryFn: async () => {
      const { data } = await axios.get(moveUrl!);
      return {
        name: data.name,
        accuracy: data.accuracy || 0,
        power: data.power || 0,
        pp: data.pp,
        type: data.type.name
      };
    }
  });
};