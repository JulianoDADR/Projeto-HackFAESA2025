'use client';

import React, { useState } from 'react';
import Image from 'next/image'; //

// --- ESTILOS ... (Seu código de estilos permanece o mesmo) ---
const styles = {
  container: { padding: '16px', fontFamily: 'Arial, sans-serif' },
  mapImage: { width: '100%', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '20px' },
  infoList: { marginBottom: '25px' },
  infoItem: { display: 'flex', justifyContent: 'space-between', padding: '12px 10px', borderBottom: '1px solid #eee', fontSize: '0.9rem' },
  infoLabel: { color: '#555', fontWeight: 'bold' },
  infoValue: { color: '#000', fontWeight: '500' },
  aiButton: { width: '100%', padding: '15px', fontSize: '1rem', fontWeight: 'bold', color: 'white', background: '#007bff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  aiButtonDisabled: { background: '#aaa', cursor: 'not-allowed' },
  aiReportBox: { background: '#f8f9fa', border: '1px solid #eee', borderRadius: '8px', padding: '16px', marginTop: '20px', whiteSpace: 'pre-wrap', color: '#333' },
  loadingText: { textAlign: 'center', marginTop: '20px', fontStyle: 'italic', color: '#555' },
  fab: { position: 'fixed', bottom: '80px', right: '20px', width: '60px', height: '60px', borderRadius: '50%', background: '#28a745', color: 'white', border: 'none', boxShadow: '0 4px 10px rgba(0,0,0,0.2)', fontSize: '1.8rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1001 }
};

// --- DADOS ESTÁTICOS ... (Seus dados permanecem os mesmos) ---
const terrenoData = [
  { label: 'Tipo de plantação', value: 'Café Arábico' },
  { label: 'Saúde do Terreno', value: '0.75' },
  { label: 'Risco de Incêndio', value: 'Baixo', color: '#28a745' },
  { label: 'Condição do solo', value: 'Alto risco de Erosão', color: '#dc3545' },
  { label: 'Condições para Manejo', value: '10 km/h' },
  { label: 'Disponibilidade Hídrica (24h)', value: '10mm' },
];

const fakeAiReport = `
Diagnóstico Rápido: Seu café está ótimo (NDVI 0.75) e seguro contra fogo. A chuva (10mm/24h) foi boa para a água no solo, mas acionou o ALERTA VERMELHO para EROSÃO. Recomendações:

Inspecione terraços, curvas de nível e áreas de escoamento.

Evite tráfego de máquinas pesadas em áreas úmidas/inclinadas.

Pulverizações podem ser feitas com cautela (vento 10 km/h).
`;

// --- COMPONENTE PRINCIPAL ---
export default function MeuTerrenoPanel() {
  const [aiReport, setAiReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Função de IA (sem alteração)
  const handleGenerateReport = () => {
    setIsLoading(true);
    setAiReport(null);
    setTimeout(() => {
      setAiReport(fakeAiReport);
      setIsLoading(false);
    }, 2500);
  };

  // --- [LÓGICA DE DOWNLOAD ATUALIZADA] ---
  const handleDownloadPDF = () => {
    // 1. Nome exato do arquivo na pasta /public
    const fileName = 'Diagnóstico Rápido do Seu Cafezal ☕️ (Baseado nos 26_10_2025).pdf';
    
    // 2. Caminho do arquivo (Next.js serve a pasta 'public' na raiz '/')
    const filePath = `/${fileName}`;

    // 3. Cria um link (<a>) temporário na memória
    const link = document.createElement('a');
    link.href = filePath;
    
    // 4. Define o atributo 'download' com o nome do arquivo.
    //    Isso força o download em vez de abrir no navegador.
    link.download = fileName;
    
    // 5. Adiciona o link ao corpo do documento (necessário para alguns navegadores)
    document.body.appendChild(link);
    
    // 6. Simula o clique no link
    link.click();
    
    // 7. Remove o link do documento
    document.body.removeChild(link);
  };

  return (
    <div style={{  marginBottom: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ccc' }}>
        <Image
          src="/meuTerreno.jpeg"
          alt="Mapa do Terreno" 
          // ⬇️ Valores estimados para que o Next.js saiba a proporção ⬇️
          width={600} 
          height={300} 
          layout="responsive" // Mantém a largura de 100%
 />

      {/* 2. Lista de Informações */}
      <div style={styles.infoList}>
        {terrenoData.map((item, index) => (
          <div key={index} style={styles.infoItem}>
            <span style={styles.infoLabel}>{item.label}</span>
            <span style={{...styles.infoValue, color: item.color || '#000'}}>
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* 3. Seção do Relatório "IA" */}
      <div>
        <button
          style={{...styles.aiButton, ...(isLoading ? styles.aiButtonDisabled : {})}}
          onClick={handleGenerateReport}
          disabled={isLoading}
        >
          {isLoading ? 'Analisando...' : 'Gerar Análise de Risco'}
        </button>

        {isLoading && (
          <div style={styles.loadingText}>
            Assistente analisando dados do terreno...
          </div>
        )}

        {aiReport && (
          <div style={styles.aiReportBox}>
            {aiReport}
          </div>
        )}
      </div>

      {/* 4. Botão Flutuante (FAB) de PDF */}
      <button 
        style={styles.fab} 
        onClick={handleDownloadPDF} // <-- Função atualizada
        title="Baixar Relatório em PDF"
      >
        PDF
      </button>

    </div>
  );
}