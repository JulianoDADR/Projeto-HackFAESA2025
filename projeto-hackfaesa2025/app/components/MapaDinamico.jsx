// components/DynamicMap.jsx (ou .tsx)
'use client'; // 1. ESSENCIAL: Define este como um Client Component

import { useMemo } from 'react';
import dynamic from 'next/dynamic';

export default function MapaDinamico() {
  
  const MapaRenderizado = useMemo(() => dynamic(
    () => import('./MapaDisplay'),
    { 
      loading: () => <div style={{height: "600px", textAlign: "center", paddingTop: "50px"}}>Carregando mapa...</div>,
      ssr: false // 3. Agora isso é permitido, pois estamos em um Client Component!
    }
  ), []); // O useMemo garante que isso só rode uma vez no cliente

  // 4. Renderiza o mapa dinâmico
  return (
    <div className='w-full' style={{ height: '600px', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden'}}>
      <MapaRenderizado />
    </div>
  );
}