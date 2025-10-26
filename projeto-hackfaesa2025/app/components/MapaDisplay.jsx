// components/MapDisplay.jsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
// 1. Importamos o 'useMap'
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
// 2. Importamos a biblioteca JS pura
import 'leaflet.heat'; 

const LOCAL_GEOJSON_URL = '/focos_10min_20251025_0300.geojson';

// --- (O código do ícone de fogo e popup permanece o mesmo) ---

// Função de Estilização: Ícone de Fogo
const pointToLayer = (feature, latlng) => {
  const fireIcon = L.divIcon({
    className: 'fire-marker-icon center flex justify-center ', // Classe do globals.css
    html: `<img class="mx-auto p-4" src="/icone-fogo.svg" alt="fogo"/>`,
    iconSize: [40, 40],
    iconAnchor: [12, 12]
  });
  return L.marker(latlng, { icon: fireIcon });
};

// Função de Interação: Popup
const onEachFeature = (feature, layer) => {
  if (feature.properties) {
    const props = feature.properties;
    const popupContent = `
      <b>Satélite:</b> ${props.satelite || 'N/A'}<br/>
      <b>Data/Hora:</b> ${props.data || 'N/A'}<br/>
      <b>Latitude:</b> ${props.lat}<br/>
      <b>Longitude:</b> ${props.lon}
    `;
    layer.bindPopup(popupContent);
  }
};


// 3. --- NOVO COMPONENTE INTERNO PARA O HEATMAP ---
// Este componente usa os 'hooks' para adicionar a camada manualmente
function HeatmapEffect({ points }) {
  const map = useMap(); // 'useMap' pega a instância do mapa do <MapContainer>

  useEffect(() => {
    if (!map || points.length === 0) return;

    // 4. Usamos 'L.heatLayer' (da biblioteca 'leaflet.heat')
    const heatLayer = L.heatLayer(points, {
      radius: 25,
      blur: 20,
      max: 1.0
    });

    // Adiciona a camada ao mapa
    heatLayer.addTo(map);

    // Função de limpeza: remove a camada quando o componente
    // for desmontado (ou quando os 'points' mudarem)
    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]); // Roda de novo se o mapa ou os pontos mudarem

  return null; // Este componente não renderiza nada no DOM
}


// --- COMPONENTE PRINCIPAL ---
function MapDisplay() {
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(LOCAL_GEOJSON_URL)
      .then(response => response.json())
      .then(data => setGeoJsonData(data))
      .catch(err => {
        console.error(err);
        setError('Falha ao carregar GeoJSON.');
      });
  }, []);

  // Preparar Dados para o Heatmap (mesma lógica de antes)
  const heatmapPoints = useMemo(() => {
    if (!geoJsonData) return [];
    
    return geoJsonData.features.map(feature => {
      const lat = feature.properties.lat;
      const lon = feature.properties.lon;
      const intensity = 1.0; 
      // 5. 'L.heatLayer' espera [lat, lon, intensity]
      return [lat, lon, intensity];
    });
  }, [geoJsonData]);

  if (error) return <div style={{color: 'red'}}><b>Erro no Mapa:</b> {error}</div>;

  const position = [-15.0, -62.0];

  return (
    <MapContainer
      center={position}
      zoom={5}
      style={{ height: '100%', width: '100%' }}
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

      {/* 6. Camada 2: O HEATMAP (usando nosso componente 'wrapper') */}
      {/* Removemos o <HeatmapLayer> da biblioteca e usamos o nosso */}
      {heatmapPoints.length > 0 && (
        <HeatmapEffect points={heatmapPoints} />
      )}
    </MapContainer>
  );
}

export default MapDisplay;