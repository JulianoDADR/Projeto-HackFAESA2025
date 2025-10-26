// components/MapaDisplay.jsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// ⬇️ Importamos a função de segurança
import { loadLeafletHeat } from '../lib/SafeLeafletHeat'; 

const LOCAL_GEOJSON_URL = '/focos_10min_20251025_0300.geojson';

// --- Funções de Estilo (Permanecem as mesmas) ---
const pointToLayer = (feature, latlng) => {
  const fireIcon = L.divIcon({
    className: 'fire-marker-icon',
    html: `<img src="/icone-fogo.svg" alt="fogo"/>`, 
    iconSize: [40, 40],
    iconAnchor: [20, 20] 
  });
  return L.marker(latlng, { icon: fireIcon });
};

const onEachFeature = (feature, layer) => {
  if (feature.properties) {
    // ... (popup content)
  }
};


// 3. --- COMPONENTE INTERNO PARA O HEATMAP (Com Wrapper de Segurança) ---
function HeatmapEffect({ points }) {
  const map = useMap(); 

  useEffect(() => {
    // 1. Chamamos a função de segurança: ela carrega o 'leaflet.heat'
    loadLeafletHeat(); 
    
    // Verificação adicional, embora o wrapper já faça a maior parte
    if (typeof window === 'undefined') {
        return;
    }

    let heatLayer;
    
    const initializeHeatmap = () => {
        // Agora podemos checar se o L.heatLayer está disponível.
        if (!map || points.length === 0 || !L.heatLayer) return;
            
        // 2. Força o redesenho (para corrigir o mapa quebrado)
        map.invalidateSize(); 

        // 3. Cria e adiciona a camada
        heatLayer = L.heatLayer(points, {
            radius: 25,
            blur: 20,
            max: 1.0
        }).addTo(map);
    };
    
    // Timeout para dar tempo ao DOM de carregar
    const timeoutId = setTimeout(initializeHeatmap, 50);

    return () => {
        clearTimeout(timeoutId);
        if (map && heatLayer) {
            map.removeLayer(heatLayer);
        }
    };
  }, [map, points]); 

  return null; 
}


// --- COMPONENTE PRINCIPAL ---
function MapaDisplay() {
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(LOCAL_GEOJSON_URL)
      .then(response => {
           if (!response.ok) throw new Error('Falha ao carregar GeoJSON local.');
           return response.json();
       })
      .then(data => setGeoJsonData(data))
      .catch(err => {
        console.error(err);
        setError('Falha ao carregar GeoJSON.');
      });
  }, []);

  const heatmapPoints = useMemo(() => {
    if (!geoJsonData) return [];
    
    return geoJsonData.features.map(feature => {
      const lat = feature.properties.lat;
      const lon = feature.properties.lon;
      const intensity = 1.0; 
      return [lat, lon, intensity];
    });
  }, [geoJsonData]);

  if (error) return <div style={{color: 'red'}}><b>Erro no Mapa:</b> {error}</div>;

  const position = [-15.0, -62.0];

  return (
    <MapContainer
      center={position}
      zoom={5}
      style={{ height: '82vh', width: '100vw' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      {/* Camada 1: OS ÍCONES (GeoJSON) */}
      {geoJsonData && (
        <GeoJSON
          data={geoJsonData}
          pointToLayer={pointToLayer}
          onEachFeature={onEachFeature}
        />
      )}

      {/* Camada 2: O HEATMAP */}
      {heatmapPoints.length > 0 && (
        <HeatmapEffect points={heatmapPoints} />
      )}
    </MapContainer>
  );
}

export default MapaDisplay;