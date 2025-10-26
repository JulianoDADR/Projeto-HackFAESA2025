// components/SaudeSoloDashboard.jsx
'use client'; 

import React from 'react';
// Importa os gráficos que você já instalou
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- [DADOS FICTÍCIOS / HARDCODED] ---
// Como solicitado, todos os dados estão fixos no código.
const dadosSolo = {
  // KPIs que você pediu:
  umidadeSolo: { valor: 35, unidade: '%', status: 'atenção' },
  ph: { valor: 5.2, status: 'ácido', cor: '#dc3545' }, // Ruim
  vento: { valor: 15, unidade: 'km/h' },
  materiaOrganica: { valor: 2.8, unidade: '%', status: 'médio', cor: '#ffc107' }, // Atenção
  // Níveis de 1 a 100 para o gráfico
  nutrientes: [
    { nome: 'Nitrogênio (N)', nivel: 60, status: 'Suficiente' },
    { nome: 'Fósforo (P)', nivel: 25, status: 'Baixo' },
    { nome: 'Potássio (K)', nivel: 70, status: 'Suficiente' },
    { nome: 'Cálcio (Ca)', nivel: 30, status: 'Baixo' },
    { nome: 'Magnésio (Mg)', nivel: 55, status: 'Suficiente' },
    { nome: 'Enxofre (S)', nivel: 65, status: 'Suficiente' },
  ],
  ctc: { valor: 7.5, unidade: 'cmolc/dm³', status: 'média' },
  saturacaoBases: { valor: 45, unidade: '%', status: 'baixa', cor: '#dc3545' }, // Ruim
  aluminio: { valor: 0.8, unidade: 'cmolc/dm³', status: 'alto', cor: '#dc3545' }, // Ruim
};

// --- [TEXTO FIXO DO DIAGNÓSTICO / HARDCODED] ---
const diagnostico = `
Seu solo apresenta acidez elevada (pH ${dadosSolo.ph.valor}) e **toxicidade por Alumínio (Al³+ ${dadosSolo.aluminio.valor})**. 
A Saturação por Bases (V% ${dadosSolo.saturacaoBases.valor}%) está baixa.

**Ação Imediata (Correção):** É essencial realizar a **calagem** (aplicação de calcário) para neutralizar o Alumínio, elevar o pH e fornecer Cálcio (Ca), que também está em nível baixo.

Ação (Fertilização):** O **Fósforo (P)** está em nível muito baixo. Planeje uma adubação fosfatada na próxima janela de manejo.
`;

// --- [ESTILOS] ---
const styles = {
  gridContainer: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' },
  kpiCard: { background: '#f8f9fa', border: '1px solid #eee', borderRadius: '8px', padding: '16px', textAlign: 'center' },
  kpiLabel: { fontSize: '0.9rem', color: '#555', marginBottom: '8px' },
  kpiValue: { fontSize: '1.8rem', fontWeight: 'bold', lineHeight: 1 },
  kpiContext: { fontSize: '0.8rem', fontStyle: 'italic', marginTop: '5px' },
  chartContainer: { height: '300px', background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '20px' },
  aiReportBox: { background: '#fff8e1', border: '1px solid #ffecb3', borderRadius: '8px', padding: '20px', lineHeight: '1.6' }
};

// --- [COMPONENTE DO DASHBOARD] ---
export default function SaudeSoloDashboard() {
  
  // Função helper para colorir as barras do gráfico
  const NivelBar = ({ x, y, width, height, payload }) => {
    let cor = '#28a745'; // Verde
    if (payload.nivel < 40) cor = '#dc3545'; // Vermelho
    else if (payload.nivel < 60) cor = '#ffc107'; // Amarelo
    return <rect x={x} y={y} width={width} height={height} fill={cor} />;
  };

  return (
    <div style={{ padding: '10px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Diagnóstico de Saúde do Terreno</h2>

      {/* --- SEÇÃO 1: INDICADORES CRÍTICOS (pH, Al, V%) --- */}
      <h3>Indicadores Críticos</h3>
      <div style={styles.gridContainer}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>pH do Solo</div>
          <div style={{ ...styles.kpiValue, color: dadosSolo.ph.cor }}>{dadosSolo.ph.valor}</div>
          <div style={{...styles.kpiContext, color: dadosSolo.ph.cor}}>Status: {dadosSolo.ph.status}</div>
        </div>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>Alumínio Trocável (Al³+)</div>
          <div style={{ ...styles.kpiValue, color: dadosSolo.aluminio.cor }}>
            {dadosSolo.aluminio.valor} <span style={{fontSize: '1rem'}}>{dadosSolo.aluminio.unidade}</span>
          </div>
          <div style={{...styles.kpiContext, color: dadosSolo.aluminio.cor}}>Status: {dadosSolo.aluminio.status}</div>
        </div>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>Saturação por Bases (V%)</div>
          <div style={{ ...styles.kpiValue, color: dadosSolo.saturacaoBases.cor }}>
            {dadosSolo.saturacaoBases.valor}<span style={{fontSize: '1rem'}}>{dadosSolo.saturacaoBases.unidade}</span>
          </div>
          <div style={{...styles.kpiContext, color: dadosSolo.saturacaoBases.cor}}>Status: {dadosSolo.saturacaoBases.status}</div>
        </div>
      </div>

      {/* --- SEÇÃO 2: PILARES DA FERTILIDADE E CONDIÇÕES (M.O., CTC, Umidade, Vento) --- */}
      <h3>Pilares da Fertilidade e Condições</h3>
      <div style={{ ...styles.gridContainer, gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>Matéria Orgânica (M.O.)</div>
          <div style={{ ...styles.kpiValue, color: dadosSolo.materiaOrganica.cor }}>
            {dadosSolo.materiaOrganica.valor}<span style={{fontSize: '1rem'}}>{dadosSolo.materiaOrganica.unidade}</span>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>CTC</div>
          <div style={styles.kpiValue}>
            {dadosSolo.ctc.valor}<span style={{fontSize: '1rem'}}>{dadosSolo.ctc.unidade}</span>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>Umidade do Solo</div>
          <div style={styles.kpiValue}>
            {dadosSolo.umidadeSolo.valor}<span style={{fontSize: '1rem'}}>{dadosSolo.umidadeSolo.unidade}</span>
          </div>
        </div>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>Vento</div>
          <div style={styles.kpiValue}>
            {dadosSolo.vento.valor}<span style={{fontSize: '1rem'}}>{dadosSolo.vento.unidade}</span>
          </div>
        </div>
      </div>

      {/* --- SEÇÃO 3: NÍVEIS DE MACRONUTRIENTES (NPK, Ca, Mg, S) --- */}
      <h3>Níveis de Macronutrientes</h3>
      <div style={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dadosSolo.nutrientes} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis dataKey="nome" type="category" width={100} />
            <Tooltip />
            <Legend />
            <Bar dataKey="nivel" fill="#8884d8" name="Nível (0-100)" shape={<NivelBar />} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* --- SEÇÃO 4: DIAGNÓSTICO (TEXTO FIXO) --- */}
      <h3>Diagnóstico Rápido e Ação</h3>
      <div style={styles.aiReportBox}>
        <pre style={{whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0}}>{diagnostico}</pre>
      </div>
    </div>
  );
}