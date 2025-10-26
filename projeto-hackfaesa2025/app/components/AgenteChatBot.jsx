// components/ChatAssistant.jsx
'use client';

import React, { useState } from 'react';
import { Toaster, toast } from 'react-hot-toast'; // Para notificações de erro

// Estilos para o chat
const styles = {
  chatContainer: { border: '1px solid #ccc', borderRadius: '8px', padding: '16px', maxWidth: '700px', margin: '20px auto', fontFamily: 'Arial, sans-serif' },
  messagesArea: { height: '400px', overflowY: 'auto', marginBottom: '16px', border: '1px solid #eee', padding: '10px', background: '#fdfdfd' },
  message: { padding: '8px 12px', borderRadius: '10px', marginBottom: '8px', maxWidth: '80%', lineHeight: '1.4', wordWrap: 'break-word' },
  userMsg: { background: '#d1e7fd', alignSelf: 'flex-end', textAlign: 'right', marginLeft: '20%' },
  botMsg: { background: '#f8f9fa', alignSelf: 'flex-start', textAlign: 'left', marginRight: '20%' },
  form: { display: 'flex' },
  input: { flexGrow: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc' },
  button: { marginLeft: '10px', padding: '10px 15px', border: 'none', background: '#007bff', color: 'white', borderRadius: '5px', cursor: 'pointer' },
  buttonDisabled: { background: '#aaa', cursor: 'not-allowed' }
};

// --- [Componente de Renderização do Insight] ---
// Este componente sabe como formatar a resposta JSON estruturada
function BotInsightCard({ response }) {
  // ... (código do BotInsightCard, se você ainda o estiver usando) ...
  // Se você está esperando APENAS o texto (como na nossa última conversa),
  // este componente pode não ser mais necessário, mas não há problema em deixá-lo.
  const cardStyles = {
    title: { fontSize: '1.1rem', fontWeight: 'bold', color: '#003366', marginBottom: '10px', borderBottom: '1px solid #eee', paddingBottom: '5px' },
    body: { whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: '0 0 15px 0', color: '#333' },
    action: { borderTop: '1px solid #ddd', paddingTop: '10px', fontWeight: 'bold', color: '#D9534F', fontSize: '0.9rem' }
  };

  return (
    <div>
      <h3 style={cardStyles.title}>{response.titulo_insight}</h3>
      <p style={cardStyles.body}>{response.corpo_texto_principal}</p>
      <div style={cardStyles.action}>
        {response.acao_imediata}
      </div>
    </div>
  );
}


// --- COMPONENTE PRINCIPAL DO CHAT ---
export default function ChatAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input || isLoading) return;

    const userInput = input;
    setMessages(prev => [...prev, { role: 'user', content: userInput }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userInput }),
      });

      if (!response.ok) {
        throw new Error('Falha ao contatar o assistente. Tente novamente.');
      }

      const data = await response.json();
      
      // Armazena a resposta (que agora deve ser uma string simples
      // vinda do 'corpo_texto_principal', graças ao nosso backend)
      setMessages(prev => [...prev, { role: 'bot', content: data.response }]);

    } catch (error) {
      toast.error(error.message);
      setInput(userInput);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.chatContainer}>
      <Toaster />

      {/* Área de Mensagens */}
      <div style={styles.messagesArea}>
        {messages.length === 0 && (
          <div style={{...styles.message, ...styles.botMsg}}>
            Olá! Sou seu assistente de IA. Pergunte-me sobre os focos de incêndio ou riscos ambientais.
          </div>
        )}
        
        <div style={{display: 'flex', flexDirection: 'column'}}>
          {messages.map((msg, index) => (
            <div key={index} style={{...styles.message, ...(msg.role === 'user' ? styles.userMsg : styles.botMsg)}}>
              
              {/* Esta lógica verifica se a resposta é um objeto (para o card)
                  ou uma string (para o texto simples) */}
              {typeof msg.content === 'object' && msg.content !== null ? (
                <BotInsightCard response={msg.content} />
              ) : (
                <pre style={{whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0}}>{String(msg.content)}</pre>
              )}
            </div>
          ))}
        </div>
        
        {isLoading && (
          <div style={{...styles.message, ...styles.botMsg, color: '#555', fontStyle: 'italic'}}>
            Assistente digitando...
          </div>
        )}
      </div>

      {/* Input do Usuário */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          value={input}
          // --- [CORREÇÃO ESTÁ AQUI] ---
          // Removido o ".g" de "e.g.target.value"
          onChange={(e) => setInput(e.target.value)} 
          // ---------------------------
          placeholder="Ex: Quais os sinais de deslizamento?"
          style={styles.input}
          disabled={isLoading}
        />
        <button 
          type="submit" 
          style={{...styles.button, ...(isLoading ? styles.buttonDisabled : {})}} 
          disabled={isLoading}
        >
          {isLoading ? '...' : 'Enviar'}
        </button>
      </form>
    </div>
  );
}