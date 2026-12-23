// Cores escolhidas pela Taci no editor (qualquer cor) e as cores de texto que
// combinam com cada fundo: fundo claro -> texto escuro, fundo escuro -> texto creme.
import type { CSSProperties } from 'react';
import type { PaginaSite } from './tipos';

/** Paleta do Barracão (atalhos no seletor); qualquer outra cor também vale. */
export const PALETA = [
  { nome: 'Floresta (fundo da página)', cor: '#121A15' },
  { nome: 'Musgo (blocos)', cor: '#1B261F' },
  { nome: 'Mel (botões)', cor: '#E3A548' },
  { nome: 'Verde escuro', cor: '#2B4433' },
  { nome: 'Verde', cor: '#34503D' },
  { nome: 'Verde rodapé', cor: '#223729' },
  { nome: 'Oliva', cor: '#667C2F' },
  { nome: 'Dourado', cor: '#C98732' },
  { nome: 'Terracota', cor: '#A8553A' },
  { nome: 'Creme', cor: '#F1E9D5' },
  { nome: 'Branco', cor: '#FFFFFF' },
  { nome: 'Grafite', cor: '#171512' },
];

// Identidade nova (bento): página floresta, blocos musgo, botões mel, creme para quebrar o ritmo.
export const COR_PAGINA_PADRAO = '#121A15';
export const COR_BLOCO_PADRAO = '#1B261F';
export const COR_CONTRASTE = '#F1E9D5';
export const COR_BOTAO_PADRAO = '#E3A548';

// Valores antigos ('escuro'/'claro') de páginas salvas antes do seletor de cor.
const LEGADO: Record<string, string> = { escuro: '#2B4433', claro: '#34503D' };

/** Cor válida (#rrggbb) ou o padrão. */
export function corOu(v: unknown, padrao: string): string {
  if (typeof v === 'string') {
    if (LEGADO[v]) return LEGADO[v];
    if (/^#[0-9a-f]{6}$/i.test(v)) return v.toUpperCase();
  }
  return padrao;
}

/** Luminância relativa (WCAG) de uma cor #rrggbb. */
function luminancia(hex: string): number {
  const canal = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

/** Fundo claro pede texto escuro (contraste melhor com grafite do que com creme). */
export function ehClara(hex: string): boolean {
  const l = luminancia(hex);
  const contrasteComCreme = (Math.max(l, 0.8) + 0.05) / (Math.min(l, 0.8) + 0.05); // creme #F1E9D5 ~ 0.80
  const contrasteComGrafite = (Math.max(l, 0.008) + 0.05) / (Math.min(l, 0.008) + 0.05); // grafite #171512 ~ 0.008
  return contrasteComGrafite > contrasteComCreme;
}

/** Variáveis de cor de uma faixa (os blocos usam var(--titulo), var(--texto)...). */
export function varsDoFundo(fundo: string): CSSProperties {
  const clara = ehClara(fundo);
  return {
    backgroundColor: fundo,
    '--fundo': fundo,
    '--titulo': clara ? '#171512' : '#F1E9D5',
    '--texto': clara ? '#2A2724' : '#E7E0D2',
    '--suave': clara ? 'rgba(23,21,18,.68)' : 'rgba(231,224,210,.62)',
    '--muito-suave': clara ? 'rgba(23,21,18,.48)' : 'rgba(231,224,210,.45)',
    '--borda': clara ? 'rgba(23,21,18,.16)' : 'rgba(241,233,213,.18)',
    '--borda-forte': clara ? 'rgba(23,21,18,.32)' : 'rgba(241,233,213,.32)',
    '--aviso': clara ? '#8A5A10' : '#E5B66F',
    // Cor de destaque usada como TEXTO (preços, retrancas): escurece em fundo claro para ter contraste.
    '--destaque-texto': clara ? 'color-mix(in srgb, var(--botao, #E3A548) 52%, black)' : 'var(--botao, #E3A548)',
    // Campos e chips dentro do bloco.
    '--alto': clara ? 'rgba(23,21,18,.06)' : 'rgba(241,233,213,.07)',
    '--esquema': clara ? 'light' : 'dark',
    color: clara ? '#2A2724' : '#E7E0D2',
  } as CSSProperties;
}

/** Botões e destaques (cor escolhida nas configurações gerais). */
export function varsDoBotao(cor: string): CSSProperties {
  return {
    '--botao': cor,
    '--botao-texto': ehClara(cor) ? '#171512' : '#FFFFFF',
    '--botao-hover': `color-mix(in srgb, ${cor} 85%, white)`,
  } as CSSProperties;
}

/** Bloco que quebra o ritmo do bento: creme sobre fundo escuro, verde sobre fundo claro. */
export function corContraste(fundo: string): string {
  return ehClara(fundo) ? '#1F3125' : COR_CONTRASTE;
}

/** Mistura duas cores #rrggbb (t = 0 fica a primeira, 1 fica a segunda). */
export function misturar(a: string, b: string, t: number): string {
  const c = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  const canal = (i: number) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, '0');
  return `#${canal(1)}${canal(3)}${canal(5)}`.toUpperCase();
}

/** Superfície do cabeçalho e do rodapé: um tom acima (ou abaixo, em página clara) do fundo da página. */
export function corCartao(pagina: string): string {
  if (pagina === COR_PAGINA_PADRAO) return COR_BLOCO_PADRAO;
  return misturar(pagina, ehClara(pagina) ? '#FFFFFF' : '#F1E9D5', ehClara(pagina) ? 0.55 : 0.05);
}

// ---- Paleta antiga -> nova ----
// Páginas e rascunhos salvos antes do bento guardam a paleta anterior: página
// #2B4433, blocos alternando #34503D/#2B4433 e botões #C98732. No bento o cartão
// da mesma cor da página some (texto solto no fundo), então, na leitura, essa
// combinação vira a paleta nova.
// Quem decide é a versão gravada (versaoPaleta), não só a cor: uma página salva
// já no bento com o verde escuro escolhido de propósito não é convertida.
// Página legada com outra cor de página também fica intacta.
/** Versão da paleta do bento; toda página lida passa a carregar este número. */
export const VERSAO_PALETA = 2;
const PAGINA_ANTIGA = '#2B4433';
const BLOCOS_ANTIGOS = new Set(['#2B4433', '#34503D']);
const BOTAO_ANTIGO = '#C98732';

type BlocoComProps = { type: string; props: Record<string, unknown> };
const ehBloco = (v: unknown): v is BlocoComProps =>
  !!v && typeof v === 'object' && typeof (v as BlocoComProps).type === 'string'
  && !!(v as BlocoComProps).props && typeof (v as BlocoComProps).props === 'object';

/** Troca o fundo antigo do bloco e desce nos slots (blocos dentro de Colunas). */
function blocoNaPaletaNova<B extends BlocoComProps>(bloco: B): B {
  const props: Record<string, unknown> = {};
  for (const [campo, valor] of Object.entries(bloco.props)) {
    if (campo === 'fundo' && BLOCOS_ANTIGOS.has(corOu(valor, ''))) props[campo] = COR_BLOCO_PADRAO;
    else if (Array.isArray(valor) && valor.length > 0 && valor.every(ehBloco)) props[campo] = valor.map(blocoNaPaletaNova);
    else props[campo] = valor;
  }
  return { ...bloco, props };
}

/** Página na paleta atual: converte a combinação antiga, devolve qualquer outra intacta. */
export function paletaAtual(pagina: PaginaSite): PaginaSite {
  const raiz = pagina.root.props;
  if ((raiz.versaoPaleta ?? 1) >= VERSAO_PALETA) return pagina;
  // Legada: marca a versão (a próxima publicação grava) e só converte a combinação antiga.
  if (corOu(raiz.corPagina, '') !== PAGINA_ANTIGA) return { ...pagina, root: { props: { ...raiz, versaoPaleta: VERSAO_PALETA } } };
  return {
    root: { props: {
      ...raiz,
      versaoPaleta: VERSAO_PALETA,
      corPagina: COR_PAGINA_PADRAO,
      corBotao: corOu(raiz.corBotao, '') === BOTAO_ANTIGO ? COR_BOTAO_PADRAO : raiz.corBotao,
    } },
    content: pagina.content.map(blocoNaPaletaNova),
    ...(pagina.zones ? { zones: Object.fromEntries(Object.entries(pagina.zones).map(([zona, blocos]) => [zona, blocos.map(blocoNaPaletaNova)])) } : {}),
  };
}
