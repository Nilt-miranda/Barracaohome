// A página inicial de hoje montada com os blocos do editor. É o que aparece
// enquanto nada for publicado (ou se a API cair) e o ponto de partida da Taci.
import {
  CARDAPIO_EVENTOS, ENDERECO, FOTO_CHEF, FOTO_HERO, FOTO_HISTORIA, FOTOS_AMBIENTE, FOTOS_EVENTOS, HORARIOS,
  INCLUSO_SALAO, INSTAGRAM_URL, NOTA_BUFFETS, SLOGAN, TEXTO_CHEF, TEXTO_EVENTOS, TEXTO_HISTORIA, WHATSAPP_EVENTOS,
} from '../site';
import { VERSAO_PALETA, paletaAtual } from './cores';
import type { PaginaSite, RaizProps } from './tipos';

export const RAIZ_PADRAO: RaizProps = {
  slogan: SLOGAN,
  whatsappEventos: WHATSAPP_EVENTOS,
  endereco: ENDERECO,
  horarios: HORARIOS.join('\n'),
  instagramUrl: INSTAGRAM_URL,
  menu: [
    { rotulo: 'Início', ancora: 'inicio' },
    { rotulo: 'Nossa História', ancora: 'historia' },
    { rotulo: 'Eventos', ancora: 'eventos' },
    { rotulo: 'Ambiente', ancora: 'ambiente' },
    { rotulo: 'Contato', ancora: 'contato' },
  ],
  botaoTopoTexto: 'Organize seu evento',
  botaoTopoAncora: 'eventos',
  corPagina: '#121A15',
  corBotao: '#E3A548',
};

const texto = (ps: string[]) => ps.join('\n\n');

export const PAGINA_PADRAO: PaginaSite = {
  // RAIZ_PADRAO fica sem versão de propósito: é ela que preenche o que falta em páginas
  // salvas, e uma página legada não pode ganhar a versão nova antes da conversão.
  root: { props: { ...RAIZ_PADRAO, versaoPaleta: VERSAO_PALETA } },
  content: [
    { type: 'Destaque', props: { id: 'Destaque-inicio', ancora: 'inicio', titulo: 'Barracão da Praça', texto: SLOGAN, foto: FOTO_HERO, descricaoFoto: 'Salão do Barracão da Praça', botaoTexto: 'Organize seu evento', botaoAncora: 'eventos', linkTexto: 'Conheça o Barracão', linkAncora: 'historia' } },
    { type: 'TextoFoto', props: { id: 'TextoFoto-historia', ancora: 'historia', fundo: '#F1E9D5', titulo: 'Nossa história', texto: texto(TEXTO_HISTORIA), foto: FOTO_HISTORIA, descricaoFoto: 'O Barracão no começo', lado: 'esquerda', formato: 'paisagem' } },
    { type: 'TextoFoto', props: { id: 'TextoFoto-cozinha', ancora: 'cozinha', fundo: '#1B261F', titulo: 'Quem faz acontecer', texto: texto(TEXTO_CHEF), foto: FOTO_CHEF, descricaoFoto: 'Cozinheiro do Barracão da Praça', lado: 'direita', formato: 'retrato' } },
    { type: 'Eventos', props: {
      id: 'Eventos-eventos', ancora: 'eventos', fundo: '#1B261F', titulo: 'Vai comemorar?', texto: texto(TEXTO_EVENTOS),
      chamada: 'Conta pra gente o que você está planejando. A conversa continua pelo WhatsApp.',
      salao: CARDAPIO_EVENTOS.salao, capacidadeSalao: CARDAPIO_EVENTOS.capacidadeSalao, minimoPessoas: CARDAPIO_EVENTOS.minimoPessoas,
      bebidasPorPessoa: CARDAPIO_EVENTOS.bebidasPorPessoa, inclusoSalao: INCLUSO_SALAO.join('\n'), notaBuffets: NOTA_BUFFETS,
      buffets: CARDAPIO_EVENTOS.buffets.map((b) => ({ nome: b.nome, precoPorPessoa: b.precoPorPessoa, carnes: (b.carnes ?? []).join(', ') })),
      adicionais: [],
      fotos: FOTOS_EVENTOS.map((f) => ({ foto: f.src, descricao: f.alt })),
    } },
    { type: 'Galeria', props: { id: 'Galeria-ambiente', ancora: 'ambiente', fundo: '#1B261F', titulo: 'O ambiente', estilo: 'mosaico', fotos: FOTOS_AMBIENTE.map((f) => ({ foto: f.src, descricao: f.alt })) } },
    { type: 'Contato', props: { id: 'Contato-contato', ancora: 'contato', fundo: '#1B261F', titulo: 'Contato', mostrarMapa: 'sim' } },
  ],
};

/**
 * Aceita só páginas no formato do editor de blocos; qualquer outra coisa vira o padrão.
 * Site e editor leem por aqui, então páginas com a paleta antiga já chegam convertidas
 * (e, ao publicar pelo editor, a paleta nova é gravada).
 */
export function paginaOuPadrao(dados: unknown): PaginaSite {
  const d = dados as Partial<PaginaSite> | null;
  if (!d || typeof d !== 'object' || !Array.isArray(d.content) || !d.root || typeof d.root !== 'object') return PAGINA_PADRAO;
  return paletaAtual({
    root: { props: { ...RAIZ_PADRAO, ...((d.root as { props?: Partial<RaizProps> }).props ?? {}) } },
    content: d.content,
    zones: d.zones,
  });
}
