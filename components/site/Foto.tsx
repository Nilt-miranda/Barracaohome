import Image from 'next/image';

/**
 * Foto da página pública. Ocupa o bloco pai inteiro (o pai define tamanho/proporção).
 * Sem `src`, mostra o espaço reservado com o nome da foto que falta.
 */
export default function Foto({ src, alt, className = '', prioridade = false, zoom = true }: {
  src: string; alt: string; className?: string; prioridade?: boolean; zoom?: boolean;
}) {
  // Quem passa `absolute` já posiciona a foto; `relative` junto zeraria a altura.
  const posicao = /(^|\s)absolute(\s|$)/.test(className) ? '' : 'relative';
  return (
    <div className={`${posicao} overflow-hidden bg-[var(--alto,rgba(241,233,213,.07))] ${className}`}>
      {src ? (
        <Image unoptimized fill src={src} alt={alt} loading={prioridade ? 'eager' : 'lazy'}
          className={`object-cover ${zoom ? 'site-foto-zoom' : ''}`} />
      ) : (
        <span className="absolute bottom-3 left-4 text-xs text-[var(--muito-suave)]">Foto: {alt}</span>
      )}
    </div>
  );
}
