'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import BotaoQrCode from './BotaoQrCode';
import Marca from './Marca';
import { PAGINA } from '../../lib/blocos/layout';

const NAV_PADRAO = [
  { href: '#inicio', rotulo: 'Início' },
  { href: '#historia', rotulo: 'Nossa História' },
  { href: '#eventos', rotulo: 'Eventos' },
  { href: '#contato', rotulo: 'Contato' },
];

// Cabeçalho em faixa de ponta a ponta (fundo translúcido com desfoque); o conteúdo
// fica na mesma largura dos blocos. Cores vêm das variáveis da página
// (cor escolhida nas configurações do site); menu e botão do topo também.
const ITEM = 'rounded-full px-3.5 py-2 text-sm text-[var(--suave)] transition-colors hover:bg-[color-mix(in_srgb,var(--titulo)_6%,transparent)] hover:text-[var(--titulo)]';
const BOTAO = 'rounded-full bg-[var(--botao,#E3A548)] font-semibold text-[var(--botao-texto,#171512)] transition-colors hover:bg-[var(--botao-hover,#EDB868)]';

export default function Cabecalho({ nav = NAV_PADRAO, botaoTexto = 'Organize seu evento', botaoHref = '#eventos' }: {
  nav?: { href: string; rotulo: string }[]; botaoTexto?: string; botaoHref?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const NAV = nav;

  return (
    <header className="sticky top-0 z-40 border-b border-[color-mix(in_oklab,var(--titulo)_9%,transparent)] bg-[color-mix(in_srgb,var(--cartao,#1B261F)_85%,transparent)] shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45)] backdrop-blur-md">
      <div className={PAGINA}>
        <div className="flex h-16 items-center gap-2 sm:gap-4">
          <a href="#inicio" aria-label="Barracão da Praça — início" className="mr-auto rounded-xl"><Marca tamanho={40} /></a>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => <a key={n.href} href={n.href} className={ITEM}>{n.rotulo}</a>)}
          </nav>

          {/* Mesmo breakpoint do menu (lg): entre 1024 e 1279px fica só o ícone, com o texto a partir de xl. */}
          <BotaoQrCode rotulo="QR da mesa" rotuloClassName="hidden xl:inline"
            className={`hidden items-center gap-1.5 lg:inline-flex ${ITEM}`} />

          {botaoTexto && (
            <a href={botaoHref} className={`hidden px-5 py-2.5 text-sm sm:inline-block ${BOTAO}`}>{botaoTexto}</a>
          )}

          <button
            type="button"
            onClick={() => setAberto((a) => !a)}
            aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={aberto}
            className="rounded-full p-2.5 text-[var(--titulo)] transition-colors hover:bg-[color-mix(in_srgb,var(--titulo)_6%,transparent)] lg:hidden"
          >
            {aberto ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {aberto && (
          <nav className="-mx-1 pb-4 lg:hidden">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setAberto(false)}
                className="block rounded-2xl px-4 py-3 text-base text-[var(--titulo)] transition-colors hover:bg-[color-mix(in_srgb,var(--titulo)_6%,transparent)]">
                {n.rotulo}
              </a>
            ))}
            {botaoTexto && (
              <a href={botaoHref} onClick={() => setAberto(false)} className={`mt-2 block px-4 py-3 text-center sm:hidden ${BOTAO.replace('rounded-full', 'rounded-2xl')}`}>
                {botaoTexto}
              </a>
            )}
            <BotaoQrCode rotulo="Ler o QR Code da mesa"
              className="mt-2 flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-base text-[var(--suave)] hover:bg-[color-mix(in_srgb,var(--titulo)_6%,transparent)]" />
          </nav>
        )}
      </div>
    </header>
  );
}
