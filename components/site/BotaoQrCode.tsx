'use client';

import { useState } from 'react';
import { QrCode, X } from 'lucide-react';
import LeitorQrCode from '../LeitorQrCode';
import { destinoDoQrCode, hashDoQrCode } from '../../lib/sessao-mesa';
import { iniciarSessaoMesa } from '../../lib/use-sessao-mesa';

/** `rotuloClassName` permite esconder o texto em telas médias; o nome acessível continua no aria-label. */
export default function BotaoQrCode({ className, rotulo = 'Escanear QR Code', rotuloClassName = '' }: {
  className?: string; rotulo?: string; rotuloClassName?: string;
}) {
  const [scannerAtivo, setScannerAtivo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const fechar = () => {
    setScannerAtivo(false);
    setErro(null);
  };

  return (
    <>
      <button type="button" onClick={() => setScannerAtivo(true)} className={className} aria-label={rotulo} title={rotulo}>
        <QrCode size={17} aria-hidden />
        <span className={`whitespace-nowrap ${rotuloClassName}`}>{rotulo}</span>
      </button>

      {scannerAtivo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Escanear QR Code da mesa"
          onClick={fechar}
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#1B261F] p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-medium text-[#F1E9D5]">Escaneie o QR Code da mesa</h2>
              <button type="button" onClick={fechar} aria-label="Fechar" className="rounded-full p-1 text-[#E7E0D2]/70 hover:text-[#F1E9D5]">
                <X size={20} />
              </button>
            </div>

            {erro ? (
              <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{erro}</p>
            ) : (
              <>
                <div className="overflow-hidden rounded-2xl">
                  <LeitorQrCode
                    corCantos="#E3A548"
                    onLer={(texto) => {
                      const destino = destinoDoQrCode(texto);
                      if (!destino) {
                        setErro('Esse não é um QR Code de mesa do Barracão. Aponte para o QR Code da sua mesa.');
                        return;
                      }
                      // Ler o QR Code por aqui vale como reabrir a mesa: renova a sessão antes de ir.
                      iniciarSessaoMesa(hashDoQrCode(texto)!);
                      window.location.href = destino;
                    }}
                    onErro={() => setErro('Não foi possível acessar a câmera. Verifique as permissões.')}
                  />
                </div>
                <p className="mt-3 text-sm text-[#E7E0D2]/70">Aponte a câmera para o QR Code da mesa para fazer seu pedido</p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
