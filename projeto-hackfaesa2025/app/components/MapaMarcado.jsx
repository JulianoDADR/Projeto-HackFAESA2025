// components/RandomFireMarkers.jsx
'use client';

import React, { useState, useEffect } from 'react';
import IMAGE_SRC from '@/public/SantaLeopldina.jpeg'
import Image from 'next/image';

// --- CONFIGURAÇÕES ---
const NUM_MARKERS = 25; // Quantidade de marcadores a serem espalhados
const FIRE_ICON_SRC = '/icone-fogo.svg'; // Caminho do seu ícone de fogo na pasta /public

// --- COMPONENTE DE MARCADOR ÚNICO ---
// Usa o CSS que definimos anteriormente (fire-marker-icon)
function FireMarker({ top, left }) {
  return (
    <div
      className="fire-marker-icon"
      style={{
        position: 'absolute',
        top: `${top}%`,
        left: `${left}%`,
        // Garante que o centro do marcador (12px) esteja na posição exata
        transform: 'translate(-50%, -50%)', 
        zIndex: 10
      }}
      title={`Foco de calor em ${top.toFixed(1)}% x ${left.toFixed(1)}%`}
    >
      {/* O ícone de fogo que deve ser estilizado por CSS em globals.css */}
      <img src={FIRE_ICON_SRC} alt="Fogo" />
    </div>
  );
}


// --- COMPONENTE PRINCIPAL ---
export default function MapaMarcado() {
  const [markerPositions, setMarkerPositions] = useState([]);

  // Função para gerar posições aleatórias
  const generateRandomPositions = () => {
    const positions = [];
    for (let i = 0; i < NUM_MARKERS; i++) {
      // Gera um valor entre 10 e 90 para garantir que não saia das bordas
      const top = Math.random() * 80 + 10; 
      const left = Math.random() * 80 + 10;
      positions.push({ top, left });
    }
    setMarkerPositions(positions);
  };

  // 1. Gera as posições apenas uma vez ao carregar o componente
  useEffect(() => {
    generateRandomPositions();
  }, []);

  return (
    <figure 
      style={{
        position: 'relative',
        display: 'inline-block', // Permite que o figure se ajuste à imagem
        margin: 0,
        padding: 0,
        width: '100%',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
      }}
    >
      {/* 2. Sua Imagem Estática de Terreno */}
      <Image 
        src={IMAGE_SRC} 
        alt="Mapa do Terreno" 
        style={{
          display: 'block',
          width: '100%', 
          height: 'auto',
          borderRadius: '8px'
        }}
        onError={(e) => e.target.src = 'https://via.placeholder.com/600x300.png?text=Mapa+do+Terreno'}
      />

      {/* 3. Renderiza os Marcadores Aleatórios */}
      {markerPositions.map((pos, index) => (
        <FireMarker 
          key={index} 
          top={pos.top} 
          left={pos.left} 
        />
      ))}
    </figure>
  );
}