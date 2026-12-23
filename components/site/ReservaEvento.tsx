'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  COM_BUFFET, SERVICOS, TIPOS_EVENTO, completarHora, estimarEvento, formatarReais, linkWhatsApp, mascaraHora,
  mensagemReserva, reservaVazia, validarReserva,
  type Adicional, type CardapioEventos, type ReservaEvento as Reserva,
} from '../../lib/reserva-evento';
import { IconeWhatsApp } from './icones';

const INPUT =
  'mt-2 w-full rounded-xl border border-transparent bg-[var(--alto)] px-4 py-3 text-base text-[var(--titulo)] placeholder:text-[var(--muito-suave)] transition-colors hover:border-[var(--borda)] focus:border-[var(--botao)] focus:outline-none [color-scheme:var(--esquema)]';

// Lista do select: o navegador abre com fundo próprio, então a cor vai em cada opção.
const OPCAO = 'bg-[var(--fundo)] text-[var(--titulo)]';

// Cartão de escolha (radio/checkbox escondido): cor dos botões quando marcado.
const cartao = (marcado: boolean) =>
  `cursor-pointer rounded-xl px-4 py-3 text-base transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--botao)] ${
    marcado ? 'bg-[var(--botao)] font-semibold text-[var(--botao-texto)]' : 'bg-[var(--alto)] text-[var(--titulo)] hover:bg-[color-mix(in_srgb,var(--titulo)_10%,transparent)]'
  }`;

const precoPorPessoa = (valor: number | null) => (valor === null ? 'a combinar' : `${formatarReais(valor)} por pessoa`);
const precoAdicional = (a: Adicional) =>
  a.preco === null ? 'a combinar' : a.cobranca === 'POR_PESSOA' ? `${formatarReais(a.preco)} por pessoa` : formatarReais(a.preco);

function Campo({ rotulo, htmlFor, className = '', children }: {
  rotulo: string; htmlFor: string; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-[var(--suave)]">{rotulo}</label>
      {children}
    </div>
  );
}

// Conteúdo vem da página (publicado na aba "Site" do painel ou o padrão do código).
export default function ReservaEvento({ cardapio: CARDAPIO, notaBuffets: NOTA_BUFFETS, whatsapp: WHATSAPP_EVENTOS }: {
  cardapio: CardapioEventos; notaBuffets: string; whatsapp: string;
}) {
  const [f, setF] = useState<Reserva>(reservaVazia);
  const alternarAdicional = (nome: string) => setF((atual) => {
    const marcados = atual.adicionais ?? [];
    return { ...atual, adicionais: marcados.includes(nome) ? marcados.filter((n) => n !== nome) : [...marcados, nome] };
  });
  const set = (campo: 'nome' | 'pessoas' | 'tipo' | 'servico' | 'carne' | 'data' | 'observacoes') =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF((atual) => ({ ...atual, [campo]: e.target.value }));

  const hora = (campo: 'inicio' | 'termino') => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF((atual) => ({ ...atual, [campo]: mascaraHora(e.target.value) }));
  const fecharHora = (campo: 'inicio' | 'termino') => () =>
    setF((atual) => ({ ...atual, [campo]: completarHora(atual[campo]) }));

  // Trocar de buffet zera a carne: cada buffet tem as suas opções (ou nenhuma).
  const escolherBuffet = (e: React.ChangeEvent<HTMLInputElement>) =>
    setF((atual) => ({ ...atual, buffet: e.target.value, carne: '' }));

  const comBuffet = f.servico === COM_BUFFET;
  const buffet = comBuffet ? CARDAPIO.buffets.find((b) => b.nome === f.buffet) : undefined;
  const estimativa = estimarEvento(f, CARDAPIO);
  const reais = (i: { valor: number | null; incluso?: boolean }) =>
    i.incluso ? 'Incluso' : i.valor === null ? 'a combinar' : formatarReais(i.valor);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const agora = new Date();
    const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
    const problema = validarReserva(f, hoje, CARDAPIO);
    if (problema) {
      toast.error(problema);
      return;
    }
    window.open(linkWhatsApp(WHATSAPP_EVENTOS, mensagemReserva(f, CARDAPIO)), '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={enviar} noValidate className="grid grid-cols-6 gap-x-4 gap-y-5">
      <Campo rotulo="Nome" htmlFor="ev-nome" className="col-span-6">
        <input id="ev-nome" value={f.nome} onChange={set('nome')} placeholder="Seu nome" autoComplete="name" className={INPUT} />
      </Campo>

      <Campo rotulo="Número de pessoas" htmlFor="ev-pessoas" className="col-span-6 sm:col-span-2">
        <input id="ev-pessoas" value={f.pessoas} onChange={set('pessoas')} placeholder={`Mínimo ${CARDAPIO.minimoPessoas}`} inputMode="numeric" aria-describedby="ev-pessoas-ajuda" className={INPUT} />
        <p id="ev-pessoas-ajuda" className="mt-1.5 text-xs text-[var(--muito-suave)]">De {CARDAPIO.minimoPessoas} a {CARDAPIO.capacidadeSalao} pessoas</p>
      </Campo>

      <Campo rotulo="Tipo de evento" htmlFor="ev-tipo" className="col-span-6 sm:col-span-4">
        <div className="relative">
          <select id="ev-tipo" value={f.tipo} onChange={set('tipo')} className={`${INPUT} cursor-pointer appearance-none pr-10 ${f.tipo ? '' : 'text-[var(--muito-suave)]'}`}>
            <option value="" className={OPCAO}>Selecione</option>
            {TIPOS_EVENTO.map((t) => <option key={t} value={t} className={OPCAO}>{t}</option>)}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--suave)]" aria-hidden />
        </div>
      </Campo>

      <fieldset className="col-span-6">
        <legend className="text-sm font-medium text-[var(--suave)]">O que você precisa</legend>
        <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--alto)] p-1.5">
          {SERVICOS.map((s) => (
            <label key={s} className={`cursor-pointer rounded-xl px-4 py-2.5 text-center text-base transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--botao)] ${
              f.servico === s ? 'bg-[var(--botao)] font-semibold text-[var(--botao-texto)]' : 'text-[var(--titulo)] hover:bg-[color-mix(in_srgb,var(--titulo)_6%,transparent)]'
            }`}>
              <input type="radio" name="ev-servico" value={s} checked={f.servico === s} onChange={set('servico')} className="sr-only" />
              {s}
            </label>
          ))}
        </div>
        {comBuffet && <p className="mt-2.5 text-sm text-[var(--suave)]">Com buffet, o aluguel do salão sai de graça.</p>}
      </fieldset>

      {comBuffet && (
        <fieldset className="col-span-6">
          <legend className="text-sm font-medium text-[var(--suave)]">Buffet</legend>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
            {CARDAPIO.buffets.map((b) => (
              <label key={b.nome} className={cartao(f.buffet === b.nome)}>
                <input type="radio" name="ev-buffet" value={b.nome} checked={f.buffet === b.nome} onChange={escolherBuffet} className="sr-only" />
                <span className="block">{b.nome}</span>
                <span className={`block text-sm ${f.buffet === b.nome ? 'text-[var(--botao-texto)]/80' : 'text-[var(--suave)]'}`}>{precoPorPessoa(b.precoPorPessoa)}</span>
              </label>
            ))}
          </div>
          {NOTA_BUFFETS && <p className="mt-2.5 text-sm text-[var(--suave)]">{NOTA_BUFFETS}</p>}
          {buffet?.carnes?.length ? (
            <Campo rotulo="Carne" htmlFor="ev-carne" className="mt-5 sm:w-1/2">
              <div className="relative">
                <select id="ev-carne" value={f.carne} onChange={set('carne')} className={`${INPUT} cursor-pointer appearance-none pr-10 ${f.carne ? '' : 'text-[var(--muito-suave)]'}`}>
                  <option value="" className={OPCAO}>Selecione</option>
                  {buffet.carnes.map((c) => <option key={c} value={c} className={OPCAO}>{c}</option>)}
                </select>
                <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--suave)]" aria-hidden />
              </div>
            </Campo>
          ) : null}
        </fieldset>
      )}

      {(CARDAPIO.adicionais ?? []).length > 0 && (
        <fieldset className="col-span-6">
          <legend className="text-sm font-medium text-[var(--suave)]">Adicionais (opcional)</legend>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
            {(CARDAPIO.adicionais ?? []).map((a) => {
              const marcado = (f.adicionais ?? []).includes(a.nome);
              return (
                <label key={a.nome} className={cartao(marcado)}>
                  <input type="checkbox" checked={marcado} onChange={() => alternarAdicional(a.nome)} className="sr-only" />
                  <span className="block">{a.nome}</span>
                  <span className={`block text-sm ${marcado ? 'text-[var(--botao-texto)]/80' : 'text-[var(--suave)]'}`}>{precoAdicional(a)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <Campo rotulo="Data" htmlFor="ev-data" className="col-span-6 sm:col-span-2">
        <input id="ev-data" type="date" value={f.data} onChange={set('data')} className={INPUT} />
      </Campo>

      <Campo rotulo="Horário inicial" htmlFor="ev-inicio" className="col-span-3 sm:col-span-2">
        <input id="ev-inicio" value={f.inicio} onChange={hora('inicio')} onBlur={fecharHora('inicio')} placeholder="19:00" inputMode="numeric" maxLength={5} className={INPUT} />
      </Campo>

      <Campo rotulo="Horário final" htmlFor="ev-termino" className="col-span-3 sm:col-span-2">
        <input id="ev-termino" value={f.termino} onChange={hora('termino')} onBlur={fecharHora('termino')} placeholder="23:00" inputMode="numeric" maxLength={5} className={INPUT} />
      </Campo>

      <Campo rotulo="Observações (opcional)" htmlFor="ev-obs" className="col-span-6">
        <textarea id="ev-obs" value={f.observacoes} onChange={set('observacoes')} rows={2} maxLength={500} placeholder="Conte um pouco sobre o que você está pensando" className={`${INPUT} resize-none`} />
      </Campo>

      <div className="col-span-6 mt-1 rounded-2xl bg-[var(--alto)] p-5" aria-live="polite">
        <p className="text-sm font-medium text-[var(--suave)]">Estimativa</p>
        {estimativa ? (
          <>
          <dl className="mt-3 space-y-2">
            {estimativa.itens.map((i) => (
              <div key={i.rotulo} className="flex items-baseline justify-between gap-4">
                <dt>{i.rotulo}</dt>
                <dd className={`shrink-0 ${i.valor === null || i.incluso ? 'text-[var(--muito-suave)]' : ''}`}>{reais(i)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-t border-[var(--borda)] pt-3 text-xl text-[var(--titulo)] [font-family:Fraunces,Georgia,serif]">
              <dt>{estimativa.completo ? 'Total estimado' : 'Total parcial'}</dt>
              <dd className="tabular-nums text-[var(--destaque-texto)]">{formatarReais(estimativa.total)}</dd>
            </div>
          </dl>
          {!estimativa.completo && (
            <p className="mt-2 text-sm text-[var(--suave)]">Os itens &quot;a combinar&quot; entram no valor final.</p>
          )}
          {estimativa.avisos.map((a) => <p key={a} className="mt-2 text-sm text-[var(--aviso)]">{a}</p>)}
          </>
        ) : (
          <p className="mt-3 text-[var(--muito-suave)]">Escolha entre só o salão ou salão com buffet para ver a estimativa.</p>
        )}
        {CARDAPIO.bebidasPorPessoa !== null && (
          <p className="mt-3 text-sm text-[var(--suave)]">* Bebidas não alcoólicas: {formatarReais(CARDAPIO.bebidasPorPessoa)} por pessoa.</p>
        )}
        <p className="mt-1.5 text-sm text-[var(--suave)]">O valor final é combinado com a nossa equipe pelo WhatsApp.</p>
      </div>

      <button
        type="submit"
        className="col-span-6 mt-1 flex items-center justify-center gap-2.5 rounded-full bg-[var(--botao)] px-7 py-4 text-base font-semibold text-[var(--botao-texto)] transition-colors hover:bg-[var(--botao-hover)] sm:justify-self-start"
      >
        <IconeWhatsApp size={20} />
        Falar com a gente pelo WhatsApp
      </button>
    </form>
  );
}
