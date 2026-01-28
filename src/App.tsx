import React, { useState } from 'react';
import { usePokemon } from './hooks/usePokemon';
import { useEvolutionChain } from './hooks/useEvolutionChain';
import { useMove } from './hooks/useMove';

export default function App() {
  const [id, setId] = useState(1);
  const [isShiny, setIsShiny] = useState(false);
  const [moveIndex, setMoveIndex] = useState(0);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const [isDevOpen, setIsDevOpen] = useState(false);

  // 1. Declaración de Hooks
  const { data, isLoading, isError } = usePokemon(id);
  const { data: evolutions, isLoading: isEvoLoading } = useEvolutionChain(data?.name);
  
  const currentMove = data?.moves?.[moveIndex];
  const { data: moveDetails, isLoading: isMoveLoading } = useMove(currentMove?.move.url);

  // Función de navegación unificada
  const handlePokemonChange = (newId: number) => {
    setId(newId);
    setMoveIndex(0);
    setIsShiny(false);
    setIsSearchOpen(false);
    setIsDevOpen(false);
  };

  const handleRandomPokemon = () => {
    const randomId = Math.floor(Math.random() * 1025) + 1;
    handlePokemonChange(randomId);
  };

  // --- SOLUCIÓN AL ERROR DE TYPESCRIPT ---
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchText.trim().toLowerCase();
    
    if (query) {
      try {
        // Relacionamos el nombre con su ID mediante una petición rápida
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
        if (response.ok) {
          const result = await response.json();
          // Ahora pasamos un NUMBER (el ID real), respetando tu función
          handlePokemonChange(result.id); 
          setSearchText("");
        } else {
          console.error("Pokémon no encontrado en la base de datos.");
        }
      } catch (error) {
        console.error("Error en el sistema de búsqueda:", error);
      }
    }
  };

  if (isLoading) return <div className="loading-screen">CARGANDO...</div>;
  if (isError || !data) return <div className="error-screen">ERROR DE CONEXIÓN</div>;

  return (
    <div className="pokedex-master-container"> {/* Contenedor de referencia para el cajón */}
    
    <div className="pokedex-container">
      {/* PANEL IZQUIERDO */}
      <div className="panel">
        <div className="header">
          <span className="uppercase">{data.name}</span>
          <span> no. {data.id}</span>
        </div>
        
        <div className="screen-main">
          <img 
            src={isShiny ? data.sprites.other['official-artwork'].front_shiny : data.sprites.other['official-artwork'].front_default} 
            alt={data.name} 
          />
        </div>

        <div className="buttons-container">
          <div className="circle-button">
            <button 
                className="circle-button" 
                onClick={() => {setIsSearchOpen(!isSearchOpen); setIsDevOpen(false); }  }
                style={{ backgroundColor: isSearchOpen ? '#ffcc00' : '' }}
              >
                🔍
              </button>
          </div>
          <button onClick={() => setIsShiny(!isShiny)} className="oval-button">
            {isShiny ? 'NORMAL' : 'SHINY'}
          </button>
          <div className="circle-button">
            <button 
              className="circle-button" 
              onClick={handleRandomPokemon}
              title="Aleatorio"
            >🎲</button>
          </div>
          <div className="circle-button">
            <button 
              className="circle-button" 
              onClick={() => { setIsDevOpen(!isDevOpen); setIsSearchOpen(false); }}
              style={{ backgroundColor: isDevOpen ? '#00ff00' : '', fontSize: '8px', fontWeight: 'bold' }}
            >INFO</button>
          </div>
          
        </div>

        <div className="description-box">
          Height: {data.height/10}m Weight: {data.weight/10}kg.
        </div>

        <div className="nav-buttons" style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={() => handlePokemonChange(Math.max(1, id - 1))} className="blue-sphere" title="Previous">&#9664;</button>
          <div className="id-display">{id.toString().padStart(3, '0')}</div>
          <button onClick={() => handlePokemonChange(id + 1)} className="blue-sphere" title="Next">&#9654;</button>
        </div>
      </div>
      
      <div className="hinge"></div>

      {/* PANEL DERECHO */}
      <div className="panel">
        <div className="stats-panel">
          <div className="panel-title">STATS</div>
          {data.stats.map(s => (
            <div key={s.stat.name} className="uppercase font-mono text-[10px]">
              {s.stat.name.padEnd(15, '.')}{s.base_stat}
            </div>
          ))}
        </div>
        {/* Categoria o tipo de pokemon */}
        <div className="types-panel">
          <div className="panel-title">TYPES</div>
          {data.types.map(t => (
            <div key={t.type.name} className={`type-box type-${t.type.name} uppercase`}>
              {t.type.name}
            </div>
          ))}
        </div>

        {/* Seccion Evoluciones Pokemon */}
        <div className="panel-title">EVOLUTION CHAIN</div>
        <div className="sprites-grid">
          {isEvoLoading ? <div>...</div> : evolutions?.map((evo) => (
            <div 
              key={evo.id} 
              className={`sprite-box ${evo.name === data.name ? 'active-evo' : ''}`}
              onClick={() => handlePokemonChange(evo.id)}
            >
              <img src={evo.image} alt={evo.name} />
            </div>
          ))}
        </div>
        
        {/* Display Ataques */}
        <div className="panel-title">MOVES</div>
        <div className="moves-integrated-panel">
          <div className="moves-data-section">
            {isMoveLoading ? (
              <div className="animate-pulse self-center text-[10px]">CARGANDO ATAQUE...</div>
            ) : moveDetails ? (
              <>
                <div>
                  <div style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '10px' }}>{moveDetails.name}</div>
                  <div className="text-[9px]">Acc: {moveDetails.accuracy || '---'} | Pow: {moveDetails.power || '---'}</div>
                  <div className="text-[9px]">PP: {moveDetails.pp}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '9px', fontWeight: 'bold' }}>{moveDetails.type.toUpperCase()}</div>
                  <div className="text-[9px]">Lvl {currentMove?.version_group_details[0].level_learned_at}</div>
                </div>
              </>
            ) : (
              <div className="self-center">SIN DATOS</div>
            )}
          </div>
          <div className="moves-controls-section">
            <button 
              className="move-nav-btn" 
              onClick={() => setMoveIndex(prev => Math.max(0, prev - 1))}
              disabled={moveIndex === 0 || !data?.moves.length}
            >▲</button>
            <button 
              className="move-nav-btn" 
              onClick={() => setMoveIndex(prev => Math.min((data?.moves.length || 1) - 1, prev + 1))}
              disabled={!data?.moves.length || moveIndex >= data.moves.length - 1}
            >▼</button>
          </div>
        </div>
      </div>
    </div>

    {/* COMPARTIMENTO EXTRA (Buscar pokemon texto) */}
      <div className={`search-drawer-wrapper ${isSearchOpen ? 'open' : ''}`}>
        <form onSubmit={handleSearchSubmit}>
          <input 
            className="drawer-input"
            placeholder="INGRESA NOMBRE O ID..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value.toLowerCase())}
            autoFocus={isSearchOpen}
          />
        </form>
      </div>
      {/* PANEL DE INFORMACIÓN DEV */}
      <div className={`dev-drawer-wrapper ${isDevOpen ? 'open' : ''}`}>
        <div className="dev-content">
          <div className="dev-header">INGENIERO EN SISTEMAS COMPUTACIONALES (UAA)</div>
          <p>Diego Navarro Diez</p>
          <p>Email: diegna10@gmail.com</p>
          <p>Github: DiegoNava10</p>
        </div>
      </div>
    </div>
  );  
}