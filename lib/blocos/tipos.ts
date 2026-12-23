// Blocos da página inicial montada pela Taci no editor visual (aba Site).
// Mesmo formato validado por backend/src/site/pagina-site.ts: se mudar um
// bloco aqui, mude lá também (o teste de cada lado confere os nomes).

/** Cor de fundo #rrggbb escolhida no editor ('escuro'/'claro' de páginas antigas ainda valem). */
export type Fundo = string;
export type Formato = 'paisagem' | 'retrato' | 'quadrado' | 'larga';
export type ItemFoto = { foto: string; descricao: string };
export type ItemMenu = { rotulo: string; ancora: string };

/** Configurações gerais do site (cabeçalho, rodapé e contato). */
export type RaizProps = {
  slogan: string;
  whatsappEventos: string;
  endereco: string;
  horarios: string; // uma faixa por linha
  instagramUrl: string;
  menu: ItemMenu[];
  botaoTopoTexto: string;
  botaoTopoAncora: string;
  corPagina: string; // fundo geral da página
  corBotao: string; // botões e destaques
  // Paleta com que a página foi salva: ausente/1 = antiga (antes do bento), 2 = bento.
  // Gravada em toda publicação para não confundir um verde escolhido hoje com a paleta antiga.
  versaoPaleta?: number;
};

export type DestaqueProps = { ancora: string; titulo: string; texto: string; foto: string; descricaoFoto: string; botaoTexto: string; botaoAncora: string; linkTexto: string; linkAncora: string };
export type TextoFotoProps = { ancora: string; fundo: Fundo; titulo: string; texto: string; foto: string; descricaoFoto: string; lado: 'esquerda' | 'direita'; formato: Formato };
export type TituloProps = { ancora: string; fundo: Fundo; texto: string; tamanho: 'grande' | 'medio'; alinhamento: 'esquerda' | 'centro' };
export type TextoProps = { fundo: Fundo; texto: string; alinhamento: 'esquerda' | 'centro' };
export type ImagemProps = { fundo: Fundo; foto: string; descricao: string; formato: Formato };
export type GaleriaProps = { ancora: string; fundo: Fundo; titulo: string; estilo: 'mosaico' | 'grade'; fotos: ItemFoto[] };
export type BotaoProps = { fundo: Fundo; texto: string; destino: 'whatsapp' | 'secao' | 'link'; ancora: string; link: string; alinhamento: 'esquerda' | 'centro' };
export type ItemPreco = { nome: string; detalhe: string; preco: number | null; unidade: string };
export type ListaPrecosProps = { ancora: string; fundo: Fundo; titulo: string; subtitulo: string; itens: ItemPreco[]; nota: string };
export type BuffetBloco = { nome: string; precoPorPessoa: number | null; carnes: string };
export type AdicionalBloco = { nome: string; preco: number | null; cobranca: 'POR_PESSOA' | 'FIXO' };
export type EventosProps = {
  ancora: string; fundo: Fundo; titulo: string; texto: string; chamada: string;
  salao: number | null; capacidadeSalao: number; minimoPessoas: number; bebidasPorPessoa: number | null;
  inclusoSalao: string; notaBuffets: string; buffets: BuffetBloco[]; adicionais: AdicionalBloco[]; fotos: ItemFoto[];
};
export type ContatoProps = { ancora: string; fundo: Fundo; titulo: string; mostrarMapa: 'sim' | 'nao' };
export type EspacoProps = { fundo: Fundo; altura: 'pequeno' | 'medio' | 'grande' };
// Colunas: as duas colunas recebem outros blocos (slots do editor).
export type ColunasProps = { fundo: Fundo; esquerda: unknown; direita: unknown };

export const TIPOS_BLOCO = [
  'Destaque', 'TextoFoto', 'Titulo', 'Texto', 'Imagem', 'Galeria', 'Botao', 'ListaPrecos', 'Eventos', 'Contato', 'Colunas', 'Espaco',
] as const;
export type TipoBloco = (typeof TIPOS_BLOCO)[number];

/** Blocos que cabem dentro de uma coluna. */
export const BLOCOS_EM_COLUNA: TipoBloco[] = ['Titulo', 'Texto', 'Imagem', 'Botao', 'ListaPrecos'];

export type BlocoDados = { type: string; props: Record<string, unknown> & { id: string } };
export type PaginaSite = { root: { props: RaizProps }; content: BlocoDados[]; zones?: Record<string, BlocoDados[]> };

/** Parágrafos: separados por linha em branco. Listas: uma por linha. */
export const paragrafos = (t: string) => String(t || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
export const linhas = (t: string) => String(t || '').split('\n').map((l) => l.trim()).filter(Boolean);
