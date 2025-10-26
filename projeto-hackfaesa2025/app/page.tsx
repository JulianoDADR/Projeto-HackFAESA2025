// app/page.jsx (ou .tsx)

// 1. Importe o NOVO componente-ponte
import MapaDinamico from './components/MapaDinamico';

// Estilos (como você tinha, mas corrigi 'Width' para 'width')
const styles = {
  main: { padding: '20px', width: '100vw', margin: 'auto', fontFamily: 'Arial, sans-serif' },
  header: { borderBottom: '2px solid #eee', paddingBottom: '10px' },
  section: { marginTop: '40px' },
  mapContainer: { border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', minHeight: '600px', background: '#f9f9f9' }
};

export default function Home() {
  return (
    <div className="flex items-center justify-center bg-white font-san">
      <main className="flex w-full flex-col items-center justify-between bg-white sm:items-start">
        <MapaDinamico />
      </main>
    </div>
  );
}