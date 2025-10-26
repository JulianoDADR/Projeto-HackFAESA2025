// app/api/chat/route.js
import { NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

// 1. O SEU ENDPOINT DO N8N (Verifique se é a URL de PRODUCÃO/ATIVA)
const N8N_WEBHOOK_URL = 'https://eduardorrmalaquias.app.n8n.cloud/webhook-test/superTeste'
// Função getContextoDosFocos (permanece 100% igual)
async function getContextoDosFocos() {
  try {
    const filePath = path.join(process.cwd(), 'public', DATA_FILE_NAME);
    const fileContents = await fs.readFile(filePath, 'utf8');
    const geoJsonData = JSON.parse(fileContents);
    const focosPorSatelite = geoJsonData.features.reduce((acc, feature) => {
      const satelite = feature.properties.satelite || 'Desconhecido';
      acc[satelite] = (acc[satelite] || 0) + 1;
      return acc;
    }, {});
    const contagem = Object.entries(focosPorSatelite).map(([nome, focos]) => `${nome}: ${focos} focos`).join(', ');
    return `
      Contexto dos dados de focos de incêndio (arquivo: ${DATA_FILE_NAME}):
      - Total de focos detectados: ${geoJsonData.features.length}
      - Detecção por satélite: ${contagem}.
    `;
  } catch (error) {
    console.error("Erro ao ler arquivo de dados para IA:", error);
    return "Erro: Não foi possível carregar os dados de contexto.";
  }
}


export async function POST(request) {
  console.log("--- INÍCIO DA REQUISIÇÃO /api/chat ---");
  
  try {
    const body = await request.json();
    const userPrompt = body.prompt; 
    console.log("[API] Recebi o prompt:", userPrompt);

    const contexto = await getContextoDosFocos();
    console.log("[API] Contexto gerado.");

    console.log("[API] Chamando o webhook N8N...");
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entrada_do_usuario: userPrompt,
        contexto: contexto
      }),
    });
    
    console.log("[API] Resposta do N8N recebida. Status:", response.status);
    if (!response.ok) {
      throw new Error(`O webhook do n8n falhou: ${response.statusText}`);
    }

    const n8nData = await response.json();
    console.log("[API] Dados brutos recebidos do N8N:", JSON.stringify(n8nData, null, 2));

    const agentResponseData = n8nData.resposta_agente;

    if (!agentResponseData || typeof agentResponseData !== 'string') {
       throw new Error("N8N respondeu, mas a chave 'resposta_agente' não é uma string válida.");
    }

    // --- [MUDANÇA PRINCIPAL AQUI] ---
    // 1. "Limpa" a string, removendo os blocos de código Markdown
    //    Isso remove ```json no início e ``` no final.
    console.log("[API] Limpando a string do N8N...");
    const cleanedString = agentResponseData
      .replace(/^```json\s*/, '') // Remove o início ```json
      .replace(/\s*```$/, '');      // Remove o final ```

    // 2. Faz o PARSE da string "limpa"
    let agentResponseObject;
    try {
      agentResponseObject = JSON.parse(cleanedString);
    } catch (parseError) {
      console.error("[API] FALHA AO FAZER PARSE DA STRING JÁ LIMPA:", parseError);
      throw new Error("A resposta do N8N foi limpa, mas ainda não é um JSON válido.");
    }
    // ------------------------------------

    // 3. Extrai APENAS o "corpo_texto_principal"
    const botResponseText = agentResponseObject.corpo_texto_principal;

    if (!botResponseText) {
        throw new Error("N8N respondeu, mas a chave 'corpo_texto_principal' não foi encontrada no objeto JSON.");
    }
    
    console.log("[API] Sucesso! Enviando 'corpo_texto_principal' ao cliente.");
    
    // 4. Envia o texto simples de volta para o front-end
    return NextResponse.json({ response: botResponseText });

  } catch (error) {
    console.error("--- ERRO FATAL NA API /api/chat ---");
    console.error(error.message);
    console.error("-----------------------------------");
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}