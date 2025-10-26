// lib/SafeLeafletHeat.js

// Este arquivo existe apenas para envolver o import problemático
// e garantir que ele só seja chamado sob demanda.

let isLoaded = false;

export function loadLeafletHeat() {
    if (isLoaded || typeof window === 'undefined') {
        return;
    }
    
    // Faz o require aqui para garantir que ele esteja no escopo
    require('leaflet.heat');
    isLoaded = true;
}