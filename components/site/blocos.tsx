// Aparência de cada bloco da página inicial. Sem estado: roda no servidor (site
// publicado) e dentro do editor visual. O formulário de eventos é o único
// pedaço interativo (ReservaEvento, client component).
//
// Identidade "bento": cada bloco vira um cartão arredondado sobre o fundo da
// página. A cor escolhida no editor (`fundo`) pinta o cartão; o texto fica claro
// ou escuro conforme essa cor (varsDoFundo). As props são as mesmas de antes,
// então páginas já salvas continuam valendo.
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import Cabecalho from './Cabecalho';
import Foto from './Foto';
import Marca from './Marca';
import ReservaEvento from './ReservaEvento';
import { IconeInstagram, IconeWhatsApp } from './icones';
import { formatarReais, linkWhatsApp, type CardapioEventos } from '../../lib/reserva-evento';
import {
  COR_BLOCO_PADRAO, COR_BOTAO_PADRAO, COR_PAGINA_PADRAO, corCartao, corContraste, corOu, varsDoBotao, varsDoFundo,
} from '../../lib/blocos/cores';
import { PAGINA } from '../../lib/blocos/layout';
import {
  linhas, paragrafos,
  type BotaoProps, type ContatoProps, type DestaqueProps, type EspacoProps, type EventosProps, type Formato, type Fundo,
  type GaleriaProps, type ImagemProps, type ListaPrecosProps, type RaizProps, type TextoFotoProps, type TextoProps, type TituloProps,
} from '../../lib/blocos/tipos';

const FONTE_TITULO = '[font-family:Fraunces,Georgia,serif]';
export const TITULO = `font-medium leading-[1.05] tracking-tight text-[var(--titulo)] ${FONTE_TITULO}`;
const RETRANCA = 'text-xs font-semibold uppercase tracking-[0.18em] text-[var(--destaque-texto)]';
const LINK = 'underline-offset-4 transition-colors hover:text-[var(--titulo)] hover:underline';
const BOTAO = 'inline-flex items-center gap-2 rounded-full bg-[var(--botao)] px-6 py-3.5 font-semibold text-[var(--botao-texto)] transition-colors hover:bg-[var(--botao-hover)]';
const BOTAO_VAZADO = 'inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20';
const CARTAO = 'site-cartao site-surgir';
const GRADE = 'grid grid-cols-1 gap-3 lg:grid-cols-12';
const FORMATO: Record<Formato, string> = { paisagem: 'aspect-[3/2]', retrato: 'aspect-[3/4]', quadrado: 'aspect-square', larga: 'aspect-[21/9]' };

const ancoraId = (a: string) => (a || '').replace(/^#/, '').trim() || undefined;
const href = (a: string) => (a ? (a.startsWith('#') ? a : `#${a}`) : '#inicio');
const corDoBloco = (fundo: Fundo) => corOu(fundo, COR_BLOCO_PADRAO);
const numeroWhatsApp = (n: string) => (n || '').replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
const perfilInstagram = (url: string) => (url ? `@${url.replace(/\/+$/, '').split('/').pop()}` : '');
const rotaAte = (endereco: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Barracão da Praça, ${endereco}`)}`;

/** Linha de horário "Ter a Dom: 11h – 16h" vira rótulo + faixa (sem ": " fica tudo na faixa). */
function partirHorario(linha: string) {
  const m = /^([^:]+?):\s+(.+)$/.exec(linha);
  return m ? { rotulo: m[1], faixa: m[2] } : { rotulo: '', faixa: linha };
}

/** Trecho da página com a âncora do menu. Dentro de Colunas perde a margem lateral. */
function Secao({ ancora, children }: { ancora?: string; children: ReactNode }) {
  return <section id={ancoraId(ancora || '')} className={`${PAGINA} scroll-mt-24 pt-3`}>{children}</section>;
}

/** Cartão do bento pintado com a cor escolhida. */
function Cartao({ fundo, className = '', children }: { fundo: Fundo; className?: string; children: ReactNode }) {
  return <div className={`${CARTAO} ${className}`} style={varsDoFundo(corDoBloco(fundo))}>{children}</div>;
}

/** Cartão só de foto (ocupa o cartão inteiro, com zoom leve no hover). */
function CartaoFoto({ src, alt, className = '', prioridade, children }: {
  src: string; alt: string; className?: string; prioridade?: boolean; children?: ReactNode;
}) {
  return (
    <div className={`${CARTAO} group relative ${className}`}>
      <Foto src={src} alt={alt} prioridade={prioridade} className="absolute inset-0" />
      {children}
    </div>
  );
}

/** Mantido para quem ainda importa: uma seção com um cartão só. */
export function Faixa({ fundo, ancora, grande = false, children }: { fundo: Fundo; ancora?: string; grande?: boolean; children: ReactNode }) {
  return (
    <Secao ancora={ancora}>
      <Cartao fundo={fundo} className={`@container ${grande ? 'p-7 sm:p-10' : 'p-6 sm:p-8'}`}>{children}</Cartao>
    </Secao>
  );
}

function Paragrafos({ texto, className = '' }: { texto: string; className?: string }) {
  const ps = paragrafos(texto);
  if (!ps.length) return null;
  return <div className={`space-y-4 text-lg leading-relaxed ${className}`}>{ps.map((p, i) => <p key={i}>{p}</p>)}</div>;
}

function Preco({ valor, sufixo, className = '' }: { valor: number | null | undefined; sufixo?: string; className?: string }) {
  if (valor === null || valor === undefined) return <span className={`text-[var(--suave)] ${className}`}>a combinar</span>;
  return (
    <span className={className}>
      <span className={`${FONTE_TITULO} text-lg font-semibold tabular-nums text-[var(--destaque-texto)]`}>{formatarReais(valor)}</span>
      {sufixo && <span className="ml-1.5 text-sm text-[var(--suave)]">{sufixo}</span>}
    </span>
  );
}

/** Cartão "chama no WhatsApp" na cor dos botões. */
function CartaoWhatsApp({ numero, rotulo }: { numero: string; rotulo: string }) {
  const link = linkWhatsApp(numero, 'Olá! Vim pelo site do Barracão da Praça.');
  return (
    <a href={link} target="_blank" rel="noopener noreferrer"
      className={`${CARTAO} group flex items-center justify-between gap-4 bg-[var(--botao)] p-6 text-[var(--botao-texto)] transition-colors hover:bg-[var(--botao-hover)]`}>
      <span>
        <span className="block text-sm font-medium opacity-75">{rotulo}</span>
        <span className={`${FONTE_TITULO} text-2xl font-semibold`}>{numeroWhatsApp(numero) || 'Chamar no WhatsApp'}</span>
      </span>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[var(--botao-texto)] text-[var(--botao)] transition-transform group-hover:scale-110">
        <IconeWhatsApp size={22} />
      </span>
    </a>
  );
}

export function Destaque(p: DestaqueProps & { raiz?: RaizProps }) {
  const horarios = linhas(p.raiz?.horarios ?? '').map(partirHorario);
  const endereco = p.raiz?.endereco ?? '';
  const whatsapp = p.raiz?.whatsappEventos ?? '';
  // Coluna da direita só aparece com horários ou endereço; o WhatsApp vem junto, embaixo.
  const lateral = horarios.length > 0 || Boolean(endereco);
  return (
    <Secao ancora={ancoraId(p.ancora) ?? 'inicio'}>
      <div className={GRADE}>
        <CartaoFoto src={p.foto} alt={p.descricaoFoto || 'Foto principal'} prioridade
          className={`flex flex-col min-h-[520px] sm:min-h-[560px] lg:min-h-[620px] ${lateral ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" aria-hidden />
          <div className="relative mt-auto p-6 sm:p-10">
            <h1 className={`max-w-2xl text-5xl font-medium leading-[0.95] tracking-tight text-white sm:text-7xl ${FONTE_TITULO}`}>{p.titulo}</h1>
            <Paragrafos texto={p.texto} className="mt-5 max-w-md text-white/85 sm:text-xl" />
            {(p.botaoTexto || p.linkTexto) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {p.botaoTexto && <a href={href(p.botaoAncora)} className={BOTAO}>{p.botaoTexto} <ArrowRight size={18} aria-hidden /></a>}
                {p.linkTexto && <a href={href(p.linkAncora)} className={BOTAO_VAZADO}>{p.linkTexto}</a>}
              </div>
            )}
          </div>
        </CartaoFoto>

        {lateral && (
          <div className="flex flex-col gap-3 lg:col-span-4">
            <Cartao fundo={corContraste(COR_BLOCO_PADRAO)} className="flex flex-1 flex-col p-6">
              {horarios.length > 0 ? (<>
                <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--suave)]">
                  <Clock size={16} aria-hidden /> Horários
                </p>
                <dl className="mt-4 divide-y divide-[var(--borda)]">
                  {horarios.map((h, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-4 py-2.5">
                      {h.rotulo && <dt>{h.rotulo}</dt>}
                      <dd className={`${FONTE_TITULO} text-lg font-semibold tabular-nums text-[var(--titulo)] ${h.rotulo ? 'text-right' : ''}`}>{h.faixa}</dd>
                    </div>
                  ))}
                </dl>
              </>) : (<>
                <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--suave)]">
                  <MapPin size={16} aria-hidden /> Onde estamos
                </p>
                <p className={`mt-4 text-2xl leading-snug ${TITULO}`}>{endereco}</p>
              </>)}
              {endereco && (
                <a href={rotaAte(endereco)} target="_blank" rel="noopener noreferrer" className="mt-auto flex items-center gap-2 pt-4 text-sm font-medium underline-offset-4 hover:underline">
                  <MapPin size={16} aria-hidden /> Como chegar
                </a>
              )}
            </Cartao>
            {whatsapp && <CartaoWhatsApp numero={whatsapp} rotulo="Reservas e eventos" />}
          </div>
        )}
      </div>
    </Secao>
  );
}

export function TextoFoto(p: TextoFotoProps) {
  const retrato = p.formato === 'retrato';
  const foto = (
    <CartaoFoto key="foto" src={p.foto} alt={p.descricaoFoto || p.titulo}
      className={`${FORMATO[p.formato] ?? FORMATO.paisagem} lg:aspect-auto ${retrato ? 'lg:col-span-4 lg:min-h-[520px]' : 'lg:col-span-7 lg:min-h-[420px]'}`} />
  );
  const texto = (
    <Cartao key="texto" fundo={p.fundo} className={`flex flex-col justify-center p-7 sm:p-10 ${retrato ? 'lg:col-span-8' : 'lg:col-span-5'}`}>
      {p.titulo && <h2 className={`text-4xl sm:text-5xl ${TITULO}`}>{p.titulo}</h2>}
      <Paragrafos texto={p.texto} className="mt-5" />
    </Cartao>
  );
  return (
    <Secao ancora={p.ancora}>
      <div className={GRADE}>{p.lado === 'direita' ? [texto, foto] : [foto, texto]}</div>
    </Secao>
  );
}

export function Titulo(p: TituloProps) {
  return (
    <Faixa fundo={p.fundo} ancora={p.ancora}>
      <h2 className={`${p.tamanho === 'grande' ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl'} ${TITULO} ${p.alinhamento === 'centro' ? 'text-center' : ''}`}>{p.texto}</h2>
    </Faixa>
  );
}

export function Texto(p: TextoProps) {
  return (
    <Faixa fundo={p.fundo}>
      <Paragrafos texto={p.texto} className={`max-w-3xl ${p.alinhamento === 'centro' ? 'mx-auto text-center' : ''}`} />
    </Faixa>
  );
}

export function Imagem(p: ImagemProps) {
  return (
    <Secao>
      <Cartao fundo={p.fundo} className="group">
        <Foto src={p.foto} alt={p.descricao || 'Foto'} className={`${FORMATO[p.formato] ?? FORMATO.paisagem} w-full`} />
        {p.descricao && <p className="px-6 py-4 text-sm text-[var(--suave)]">{p.descricao}</p>}
      </Cartao>
    </Secao>
  );
}

export function Galeria(p: GaleriaProps) {
  const fotos = p.fotos ?? [];
  const n = fotos.length;
  // Mosaico (mesmo desenho do "ambiente"): 1 foto grande + 4 ou + 2 menores; outras quantidades viram grade.
  const mosaico = p.estilo === 'mosaico' && (n === 5 || n === 3);
  const grade = !mosaico
    ? 'grid-cols-2 lg:grid-cols-3'
    : n === 5 ? 'grid-cols-2 lg:grid-cols-4 lg:grid-rows-[260px_260px]' : 'grid-cols-2 lg:grid-cols-3 lg:grid-rows-[260px_260px]';
  const peca = (i: number) => (!mosaico ? 'aspect-square' : i === 0 ? 'col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto' : 'aspect-square lg:aspect-auto');
  return (
    <Secao ancora={p.ancora}>
      <Cartao fundo={p.fundo} className="p-3 sm:p-4">
        {p.titulo && <h2 className={`px-3 pb-6 pt-4 text-4xl sm:px-5 sm:pt-6 sm:text-5xl ${TITULO}`}>{p.titulo}</h2>}
        <div className={`grid gap-3 ${grade}`}>
          {fotos.map((f, i) => (
            <div key={i} className={`group relative overflow-hidden rounded-2xl ${peca(i)}`}>
              <Foto src={f.foto} alt={f.descricao || `Foto ${i + 1}`} className="absolute inset-0" />
            </div>
          ))}
        </div>
      </Cartao>
    </Secao>
  );
}

export function Botao(p: BotaoProps & { whatsapp?: string }) {
  const destino = p.destino === 'whatsapp'
    ? linkWhatsApp(p.whatsapp || '', 'Olá! Vim pelo site do Barracão da Praça.')
    : p.destino === 'link' ? p.link : href(p.ancora);
  const externo = p.destino !== 'secao';
  return (
    <Faixa fundo={p.fundo}>
      <div className={p.alinhamento === 'centro' ? 'text-center' : ''}>
        <a href={destino} className={BOTAO} {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {p.destino === 'whatsapp' && <IconeWhatsApp size={18} />}{p.texto}
          {p.destino === 'secao' && <ArrowRight size={18} aria-hidden />}
        </a>
      </div>
    </Faixa>
  );
}

export function ListaPrecos(p: ListaPrecosProps) {
  return (
    <Faixa fundo={p.fundo} ancora={p.ancora} grande>
      {/* Container query: lado a lado no cartão largo, empilhado dentro de uma coluna. */}
      <div className="grid gap-8 @3xl:grid-cols-12">
        <div className="@3xl:col-span-5">
          {p.titulo && <h2 className={`text-4xl sm:text-5xl ${TITULO}`}>{p.titulo}</h2>}
          {p.subtitulo && <p className="mt-4 text-lg text-[var(--suave)]">{p.subtitulo}</p>}
        </div>
        <div className="@3xl:col-span-7">
          <dl className="divide-y divide-[var(--borda)]">
            {(p.itens ?? []).map((item, i) => (
              <div key={i} className="flex items-baseline justify-between gap-4 py-3.5 first:pt-0">
                <dt>
                  <span className={`text-lg text-[var(--titulo)] ${FONTE_TITULO}`}>{item.nome}</span>
                  {item.detalhe && <span className="block text-sm text-[var(--suave)]">{item.detalhe}</span>}
                </dt>
                <dd className="shrink-0 text-right"><Preco valor={item.preco} sufixo={item.unidade} /></dd>
              </div>
            ))}
          </dl>
          {p.nota && <p className="mt-4 text-sm text-[var(--suave)]">{p.nota}</p>}
        </div>
      </div>
    </Faixa>
  );
}

/** Converte as props do bloco de eventos no cardápio da calculadora. */
export function cardapioDoBloco(p: EventosProps): CardapioEventos {
  return {
    salao: p.salao ?? null,
    capacidadeSalao: p.capacidadeSalao || 1,
    minimoPessoas: p.minimoPessoas || 1,
    bebidasPorPessoa: p.bebidasPorPessoa ?? null,
    buffets: (p.buffets ?? []).filter((b) => b.nome).map((b) => ({
      nome: b.nome, precoPorPessoa: b.precoPorPessoa ?? null, carnes: String(b.carnes || '').split(',').map((c) => c.trim()).filter(Boolean),
    })),
    adicionais: (p.adicionais ?? []).filter((a) => a.nome).map((a) => ({ nome: a.nome, preco: a.preco ?? null, cobranca: a.cobranca })),
  };
}

export function Eventos(p: EventosProps & { whatsapp?: string }) {
  const cardapio = cardapioDoBloco(p);
  const fotos = (p.fotos ?? []).filter((f) => f.foto);
  const [capa, ...outras] = fotos;
  const adicionais = cardapio.adicionais ?? [];
  return (
    <Secao ancora={p.ancora}>
      <div className={GRADE}>
        <div className="flex flex-col gap-3 lg:col-span-5">
          {capa ? (
            <CartaoFoto src={capa.foto} alt={capa.descricao || 'Evento no Barracão'} className="flex min-h-[380px] flex-1 flex-col">
              {/* Texto do bloco pode ser longo e subir até o topo da foto: degradê mais forte. */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/35" aria-hidden />
              <div className="relative mt-auto p-7 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--botao)]">Eventos</p>
                <h2 className={`mt-3 text-4xl font-medium leading-[1.05] tracking-tight text-white sm:text-5xl ${FONTE_TITULO}`}>{p.titulo}</h2>
                <Paragrafos texto={p.texto} className="mt-4 max-w-sm text-white/85" />
              </div>
            </CartaoFoto>
          ) : (
            <Cartao fundo={p.fundo} className="p-7 sm:p-8">
              <p className={RETRANCA}>Eventos</p>
              <h2 className={`mt-3 text-4xl sm:text-5xl ${TITULO}`}>{p.titulo}</h2>
              <Paragrafos texto={p.texto} className="mt-4" />
            </Cartao>
          )}

          <Cartao fundo={corContraste(corDoBloco(p.fundo))} className="p-6 sm:p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--suave)]">Locação do espaço</p>
            <p className={`mt-2 text-3xl ${TITULO}`}>{cardapio.salao === null ? 'Valor a combinar' : formatarReais(cardapio.salao)}</p>
            <p className="mt-1 text-sm text-[var(--suave)]">de {cardapio.minimoPessoas} a {cardapio.capacidadeSalao} pessoas</p>
            {linhas(p.inclusoSalao).length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {linhas(p.inclusoSalao).map((i) => <li key={i} className="rounded-full bg-[var(--alto)] px-3.5 py-1.5 text-sm">{i}</li>)}
              </ul>
            )}
          </Cartao>

          {(cardapio.buffets.length > 0 || adicionais.length > 0) && (
            <Cartao fundo={p.fundo} className="p-6 sm:p-7">
              {cardapio.buffets.length > 0 && (
                <>
                  <p className={RETRANCA}>Prefere um evento completo?</p>
                  <p className="mt-2 text-[var(--titulo)]">Escolha um dos nossos buffets e não pague o aluguel do salão.</p>
                  <dl className="mt-3 divide-y divide-[var(--borda)]">
                    {cardapio.buffets.map((b) => (
                      <div key={b.nome} className="flex items-baseline justify-between gap-4 py-3">
                        <dt>
                          <span className={`text-lg text-[var(--titulo)] ${FONTE_TITULO}`}>{b.nome}</span>
                          {b.carnes?.length ? <span className="block text-sm text-[var(--suave)]">{b.carnes.join(' ou ')}</span> : null}
                        </dt>
                        <dd className="shrink-0 text-right"><Preco valor={b.precoPorPessoa} sufixo="por pessoa" /></dd>
                      </div>
                    ))}
                  </dl>
                  {p.notaBuffets && <p className="mt-2 text-sm text-[var(--suave)]">{p.notaBuffets}</p>}
                </>
              )}
              {adicionais.length > 0 && (
                <div className={cardapio.buffets.length > 0 ? 'mt-6' : ''}>
                  <p className={RETRANCA}>Adicionais</p>
                  <dl className="mt-3 divide-y divide-[var(--borda)]">
                    {adicionais.map((a) => (
                      <div key={a.nome} className="flex items-baseline justify-between gap-4 py-3">
                        <dt className={`text-lg text-[var(--titulo)] ${FONTE_TITULO}`}>{a.nome}</dt>
                        <dd className="shrink-0 text-right"><Preco valor={a.preco} sufixo={a.cobranca === 'POR_PESSOA' ? 'por pessoa' : undefined} /></dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </Cartao>
          )}

          {outras.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {outras.map((f, i) => <CartaoFoto key={i} src={f.foto} alt={f.descricao || `Evento ${i + 2}`} className="aspect-[3/4]" />)}
            </div>
          )}
        </div>

        <Cartao fundo={p.fundo} className="p-6 sm:p-9 lg:col-span-7">
          {p.chamada && <p className={`mb-7 text-xl leading-snug sm:text-2xl ${TITULO}`}>{p.chamada}</p>}
          <ReservaEvento cardapio={cardapio} notaBuffets={p.notaBuffets} whatsapp={p.whatsapp || ''} />
        </Cartao>
      </div>
    </Secao>
  );
}

export function Contato(p: ContatoProps & { raiz: RaizProps }) {
  const { endereco, instagramUrl, whatsappEventos } = p.raiz;
  const horarios = linhas(p.raiz.horarios);
  const mapa = endereco ? `https://www.google.com/maps?q=${encodeURIComponent(`Barracão da Praça, ${endereco}`)}&output=embed` : '';
  const comMapa = p.mostrarMapa !== 'nao';
  return (
    <Secao ancora={p.ancora}>
      <div className={GRADE}>
        <div className={`flex flex-col gap-3 ${comMapa ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
          <Cartao fundo={p.fundo} className="flex-1 p-7 sm:p-8">
            <p className={RETRANCA}>Contato</p>
            <h2 className={`mt-3 text-4xl ${TITULO}`}>{p.titulo}</h2>
            <dl className="mt-7 space-y-5 text-lg">
              {endereco && (
                <div>
                  <dt className="text-sm text-[var(--suave)]">Endereço</dt>
                  <dd className="mt-0.5">{endereco}</dd>
                  <dd className="mt-1 text-base text-[var(--suave)]"><a href={rotaAte(endereco)} target="_blank" rel="noopener noreferrer" className={LINK}>Como chegar →</a></dd>
                </div>
              )}
              {horarios.length > 0 && (
                <div>
                  <dt className="text-sm text-[var(--suave)]">Horário de funcionamento</dt>
                  {horarios.map((h) => <dd key={h} className="mt-0.5">{h}</dd>)}
                </div>
              )}
              {instagramUrl && (
                <div>
                  <dt className="text-sm text-[var(--suave)]">Instagram</dt>
                  <dd className="mt-0.5"><a href={instagramUrl} target="_blank" rel="noopener noreferrer" className={LINK}>{perfilInstagram(instagramUrl)}</a></dd>
                </div>
              )}
            </dl>
          </Cartao>
          {whatsappEventos && <CartaoWhatsApp numero={whatsappEventos} rotulo="WhatsApp" />}
        </div>

        {comMapa && (
          <div className={`${CARTAO} relative min-h-[360px] bg-[var(--alto)] lg:col-span-7`}>
            {mapa
              ? <iframe src={mapa} title="Mapa: Barracão da Praça" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 h-full w-full border-0 grayscale-[35%]" />
              : <span className="absolute bottom-4 left-5 text-sm text-[var(--suave)]">Mapa: preencha o endereço nas configurações do site</span>}
          </div>
        )}
      </div>
    </Secao>
  );
}

/** Espaço entre blocos. No bento o fundo da página aparece no vão (a cor antiga do bloco não pinta mais nada). */
export function Espaco(p: EspacoProps) {
  const altura = { pequeno: 'h-6', medio: 'h-14', grande: 'h-28' }[p.altura] ?? 'h-14';
  return <div className={altura} aria-hidden />;
}

/** Duas colunas: cada bloco de dentro é um cartão próprio, lado a lado no bento. */
export function Colunas({ esquerda, direita }: { fundo?: Fundo; esquerda: ReactNode; direita: ReactNode }) {
  // Os blocos de dentro já trazem o espaço de cima (pt-3); só a margem lateral sai.
  const coluna = 'flex min-w-0 flex-col [&_section]:px-0';
  return (
    <div className={`${PAGINA} grid grid-cols-1 gap-x-3 lg:grid-cols-2`}>
      <div className={coluna}>{esquerda}</div>
      <div className={coluna}>{direita}</div>
    </div>
  );
}

/** Moldura da página: cabeçalho e rodapé em faixas de ponta a ponta. */
export function Moldura({ raiz, children }: { raiz: RaizProps; children: ReactNode }) {
  const pagina = corOu(raiz.corPagina, COR_PAGINA_PADRAO);
  const cartao = corCartao(pagina);
  const whatsapp = linkWhatsApp(raiz.whatsappEventos, 'Olá! Vim pelo site do Barracão da Praça.');
  const menu = (raiz.menu ?? []).filter((m) => m.rotulo && m.ancora).map((m) => ({ href: href(m.ancora), rotulo: m.rotulo }));
  const RODAPE_TITULO = 'text-sm text-[var(--suave)]';
  return (
    <main className="site-pagina flex min-h-screen flex-col [font-family:DM_Sans,Arial,sans-serif]"
      style={{ ...varsDoFundo(pagina), ...varsDoBotao(corOu(raiz.corBotao, COR_BOTAO_PADRAO)), '--cartao': cartao } as CSSProperties}>
      <Cabecalho nav={menu} botaoTexto={raiz.botaoTopoTexto} botaoHref={href(raiz.botaoTopoAncora)} />
      {/* flex-1 empurra o rodapé para o fim da tela em páginas curtas; o pb é o respiro antes dele. */}
      <div className="flex-1 pb-16 lg:pb-24">{children}</div>
      <footer className="border-t border-[var(--borda)]" style={varsDoFundo(cartao)}>
        <div className={`${PAGINA} py-12 lg:py-14`}>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
            <div className="sm:col-span-2 lg:col-span-4">
              <Marca tamanho={48} />
              {raiz.slogan && <p className="mt-4 max-w-xs text-[var(--suave)]">{raiz.slogan}</p>}
              {raiz.botaoTopoTexto && <a href={href(raiz.botaoTopoAncora)} className={`mt-6 text-sm ${BOTAO.replace('px-6 py-3.5', 'px-5 py-2.5')}`}>{raiz.botaoTopoTexto}</a>}
            </div>
            {menu.length > 0 && (
              <nav aria-label="Rodapé" className="lg:col-span-2">
                <p className={RODAPE_TITULO}>Navegue</p>
                <ul className="mt-1.5 space-y-1.5">{menu.map((n) => <li key={n.href}><a href={n.href} className={LINK}>{n.rotulo}</a></li>)}</ul>
              </nav>
            )}
            {raiz.endereco && (
              <div className="lg:col-span-3">
                <p className={RODAPE_TITULO}>Visite</p>
                <p className="mt-1.5 leading-relaxed">{raiz.endereco}</p>
                {linhas(raiz.horarios).map((h) => <p key={h} className="mt-1 text-sm text-[var(--suave)]">{h}</p>)}
                <a href={rotaAte(raiz.endereco)} target="_blank" rel="noopener noreferrer" className={`mt-3 inline-block text-sm text-[var(--destaque-texto)] ${LINK}`}>Como chegar →</a>
              </div>
            )}
            <div className="lg:col-span-3">
              <p className={RODAPE_TITULO}>Fale com a gente</p>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-1.5 flex items-center gap-2 transition-colors hover:text-[var(--destaque-texto)]">
                <IconeWhatsApp size={18} />{numeroWhatsApp(raiz.whatsappEventos) || 'WhatsApp'}
              </a>
              {raiz.instagramUrl && (
                <a href={raiz.instagramUrl} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 transition-colors hover:text-[var(--destaque-texto)]">
                  <IconeInstagram size={18} />{perfilInstagram(raiz.instagramUrl)}
                </a>
              )}
              <p className="mt-3 text-sm text-[var(--suave)]">Eventos e reservas pelo WhatsApp.</p>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-2 border-t border-[var(--borda)] pt-6 text-sm text-[var(--suave)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <span>© {new Date().getFullYear()} Barracão da Praça. Todos os direitos reservados.</span>
            <span>Desenvolvido por{' '}<a href="https://digitalnexusgroup.vercel.app" target="_blank" rel="noopener noreferrer" className={LINK}>DNG</a></span>
          </div>
        </div>
      </footer>
    </main>
  );
}
