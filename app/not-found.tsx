import Image from 'next/image';
import Link from 'next/link';

const OLIVE = '#6B7C35';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-amber-50 flex items-center justify-center p-6">
      <div className="text-center max-w-sm w-full">
        <Image unoptimized loading="eager" width={96} height={96}
          src="/logo.webp"
          alt="Barracão da Praça"
          className="w-28 h-28 object-cover rounded-full shadow-md mx-auto mb-6"
        />

        <p className="text-6xl font-extrabold mb-2" style={{ color: OLIVE }}>404</p>
        <h1 className="text-xl font-bold text-gray-800 mb-2">Página não encontrada</h1>
        <p className="text-gray-500 text-sm mb-8">
          O endereço que você tentou acessar não existe ou foi movido.
          Se veio pelo QR Code da mesa, escaneie novamente.
        </p>

        <Link
          href="/"
          className="inline-block w-full text-white font-semibold py-3.5 rounded-2xl transition-opacity hover:opacity-90"
          style={{ backgroundColor: OLIVE }}
        >
          Ir para a página inicial
        </Link>

        <p className="text-xs text-gray-400 mt-8 font-semibold">Desenvolvido por DNG©2026</p>
      </div>
    </div>
  );
}
