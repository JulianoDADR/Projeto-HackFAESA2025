// app/page.jsx (ou .tsx)

// 1. Importe o NOVO componente-ponte
import Image from 'next/image';
import MapaMarcado from './components/MapaMarcado';
//import MapaDisplay from './components/MapaDisplay';


export default function Home() {
  return (
    <div className="flex items-center justify-center bg-white font-san">
      <main className="flex w-full flex-col items-center justify-between bg-white sm:items-start">
       <MapaMarcado />
      </main>
    </div>
  );
}