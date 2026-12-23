import Image from 'next/image';

export default function Marca({ tamanho = 40 }: { tamanho?: number }) {
  return (
    <span className="flex items-center gap-3">
      <Image unoptimized loading="eager" width={tamanho} height={tamanho}
        src="/logo.webp"
        alt=""
        className="rounded-xl object-cover"
        style={{ width: tamanho, height: tamanho }}
      />
      <span className="text-lg font-semibold leading-none tracking-tight text-[var(--titulo,#F1E9D5)] [font-family:Fraunces,Georgia,serif]">
        Barracão da Praça
      </span>
    </span>
  );
}
