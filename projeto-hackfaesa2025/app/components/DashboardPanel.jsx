// components/Dashboard.jsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// O MESMO arquivo GeoJSON
const LOCAL_GEOJSON_URL = '/focos_10min_20251025_0300.geojson';

// Estilos para o Dashboard
const styles = {
  container: { padding: '16px', fontFamily: 'Arial, sans-serif' },
  statsRow: { display: 'flex', justifyContent: 'space-around', marginBottom: '20px' },
  statCard: { background: '#f4f4f4', padding: '16px', borderRadius: '8px', textAlign: 'center', width: '45%' },
  statValue: { fontSize: '2rem', fontWeight: 'bold', color: '#FF0000' },
  statLabel: { fontSize: '0.9rem', color: '#555' },
  chartContainer: { height: '300px', marginBottom: '20px' },
  listContainer: { background: '#f9f9f9', borderRadius: '8px', padding: '10px', maxHeight: '200px', overflowY: 'auto' },
  listItem: { background: 'white', border: '1px solid #ddd', padding: '10px', marginBottom: '5px', borderRadius: '5px', cursor: 'pointer' },
  detailsContainer: { background: 'white', border: '1px solid #ccc', padding: '16px', marginTop: '20px', borderRadius: '8px' }
};

export default function Dashboard() {
  const [allFeatures, setAllFeatures] = useState([]);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [error, setError] = useState(null);

  // 1. Carregar os dados
  useEffect(() => {
    fetch(LOCAL_GEOJSON_URL)
      .then(response => response.json())
      .then(data => setAllFeatures(data.features || []))
      .catch(err => setError('Falha ao carregar dados.'));
  }, []);

  // 2. Processar Dados para Insights (useMemo para performance)
  const insights = useMemo(() => {
    if (allFeatures.length === 0) return { total: 0, ultimoFoco: 'N/A', dataPorHora: [] };

    // Insight 1: Contagem Total
    const total = allFeatures.length;

    // Insight 2: Último Foco
    const ultimo = allFeatures.sort((a, b) => 
      new Date(b.properties.data) - new Date(a.properties.data)
    )[0];
    const ultimoFocoData = new Date(ultimo.properties.data).toLocaleString('pt-BR');

    // Insight 3: Gráfico por Hora
    const hourlyCounts = Array(24).fill(0).map((_, i) => ({ name: `${i}h`, focos: 0 }));
    allFeatures.forEach(feature => {
      const hora = new Date(feature.properties.data).getHours();
      hourlyCounts[hora].focos++;
    });

    return { total, ultimoFoco: ultimoFocoData, dataPorHora: hourlyCounts };
  }, [allFeatures]);

  if (error) return <div style={{color: 'red'}}>{error}</div>;
  if (allFeatures.length === 0) return <div>Carregando dados do dashboard...</div>;

  return (
    <div style={styles.container}>

      {/* --- CARDS DE INSIGHTS --- */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{insights.total}</div>
          <div style={styles.statLabel}>Total de Focos</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>🔥</div>
          <div style={styles.statLabel}>Último Foco: {insights.ultimoFoco}</div>
        </div>
      </div>

      {/* --- GRÁFICO (Nossa sugestão) --- */}
      <h3>Focos por Hora do Dia</h3>
      <div style={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={insights.dataPorHora}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="focos" fill="#FF8042" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* --- LISTA E DETALHES (Como no wireframe) --- */}
      <h3>Lista de Queimadas</h3>
      <div style={styles.listContainer}>
        {allFeatures.map((feature, index) => (
          <div
            key={index}
            style={styles.listItem}
            onClick={() => setSelectedFeature(feature)}
          >
            Foco detectado em: {new Date(feature.properties.data).toLocaleString('pt-BR')}
          </div>
        ))}
      </div>

      {/* --- DETALHES AO CLICAR --- */}
      {selectedFeature && (
        <div style={styles.detailsContainer}>
          <h4>Detalhes do Foco</h4>
          <p><strong>Data/Hora:</strong> {new Date(selectedFeature.properties.data).toLocaleString('pt-BR')}</p>
          <p><strong>Satélite:</strong> {selectedFeature.properties.satelite}</p>
          <p><strong>Latitude:</strong> {selectedFeature.properties.lat}</p>
          <p><strong>Longitude:</strong> {selectedFeature.properties.lon}</p>
          <p><strong>Coordenadas:</strong> {selectedFeature.geometry.coordinates.join(', ')}</p>
        </div>
      )}
    </div>
  );
}