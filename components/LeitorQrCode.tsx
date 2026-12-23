'use client';

import { useEffect, useEffectEvent, useRef } from 'react';
import type { BrowserQRCodeReader } from '@zxing/library';

/** Abre a câmera e chama `onLer` com o texto de cada QR Code lido. `onErro` = câmera indisponível. */
export default function LeitorQrCode({ onLer, onErro, corCantos = '#C98732' }: {
  onLer: (texto: string) => void; onErro: () => void; corCantos?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const aoLer = useEffectEvent(onLer);
  const aoFalhar = useEffectEvent(onErro);

  useEffect(() => {
    let reader: BrowserQRCodeReader | undefined;
    let ativo = true;

    (async () => {
      try {
        const { BrowserQRCodeReader } = await import('@zxing/library');
        reader = new BrowserQRCodeReader();
        await reader.decodeFromVideoDevice(null, videoRef.current!, (result) => {
          if (result && ativo) aoLer(result.getText());
        });
      } catch {
        if (ativo) aoFalhar();
      }
    })();

    return () => {
      ativo = false;
      reader?.reset();
    };
  }, []);

  const canto = 'absolute h-8 w-8';
  return (
    <div className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: '1 / 1' }}>
      <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="relative h-48 w-48">
          <div className={`${canto} left-0 top-0 border-l-4 border-t-4`} style={{ borderColor: corCantos }} />
          <div className={`${canto} right-0 top-0 border-r-4 border-t-4`} style={{ borderColor: corCantos }} />
          <div className={`${canto} bottom-0 left-0 border-b-4 border-l-4`} style={{ borderColor: corCantos }} />
          <div className={`${canto} bottom-0 right-0 border-b-4 border-r-4`} style={{ borderColor: corCantos }} />
        </div>
      </div>
    </div>
  );
}
