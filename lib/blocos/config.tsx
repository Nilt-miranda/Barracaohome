// Configuração dos blocos para o Puck: nome, valores iniciais e aparência.
// Sem campos de edição (estes ficam em editor.tsx, que só roda no painel), então
// pode ser usada no servidor para renderizar o site publicado.
import type { Config } from '@puckeditor/core';
import {
  Botao, Colunas, Contato, Destaque, Espaco, Eventos, Galeria, Imagem, ListaPrecos, Moldura, Texto, TextoFoto, Titulo,
} from '../../components/site/blocos';
import { BLOCOS_EM_COLUNA } from './tipos';
import type {
  BotaoProps, ContatoProps, DestaqueProps, EspacoProps, EventosProps, GaleriaProps, ImagemProps, ListaPrecosProps,
  RaizProps, TextoFotoProps, TextoProps, TituloProps, Fundo,
} from './tipos';
import { RAIZ_PADRAO } from './padrao';

/** Configurações gerais ficam em metadata.raiz (contato e WhatsApp usados por alguns blocos). */
const raizDe = (meta: { raiz?: RaizProps } | undefined): RaizProps => meta?.raiz ?? RAIZ_PADRAO;

type Componentes = {
  Destaque: DestaqueProps; TextoFoto: TextoFotoProps; Titulo: TituloProps; Texto: TextoProps; Imagem: ImagemProps;
  Galeria: GaleriaProps; Botao: BotaoProps; ListaPrecos: ListaPrecosProps; Eventos: EventosProps; Contato: ContatoProps;
  Colunas: { fundo: Fundo; esquerda: unknown; direita: unknown }; Espaco: EspacoProps;
};

export type ConfigSite = Config<Componentes, RaizProps>;

// Slots das colunas: declarados aqui (e não só no editor) porque é por eles que
// o Puck transforma cada coluna em blocos também no site publicado.
export const CAMPOS_COLUNAS = {
  // Cor antiga: guardada (páginas salvas têm), mas no bento não pinta nada, então fica oculta.
  fundo: { type: 'text' as const, label: 'Cor de fundo', visible: false },
  esquerda: { type: 'slot' as const, label: 'Coluna da esquerda', allow: [...BLOCOS_EM_COLUNA] },
  direita: { type: 'slot' as const, label: 'Coluna da direita', allow: [...BLOCOS_EM_COLUNA] },
};

export const configBase: ConfigSite = {
  root: {
    defaultProps: RAIZ_PADRAO,
    render: ({ children, ...props }) => <Moldura raiz={{ ...RAIZ_PADRAO, ...props }}>{children}</Moldura>,
  },
  components: {
    Destaque: {
      label: 'Destaque (topo)',
      defaultProps: { ancora: 'inicio', titulo: 'Barracão da Praça', texto: 'Comida boa, feita com amor.', foto: '/site/salao.jpg', descricaoFoto: 'Salão do Barracão da Praça', botaoTexto: 'Organize seu evento', botaoAncora: 'eventos', linkTexto: 'Conheça o Barracão', linkAncora: 'historia' },
      render: ({ puck, ...p }) => <Destaque {...p} raiz={raizDe(puck.metadata)} />,
    },
    TextoFoto: {
      label: 'Texto com foto',
      defaultProps: { ancora: '', fundo: '#1B261F', titulo: 'Título da seção', texto: 'Escreva aqui. Separe os parágrafos com uma linha em branco.', foto: '/site/historia.jpg', descricaoFoto: '', lado: 'esquerda', formato: 'paisagem' },
      render: (p) => <TextoFoto {...p} />,
    },
    Titulo: {
      label: 'Título',
      defaultProps: { ancora: '', fundo: '#1B261F', texto: 'Novo título', tamanho: 'medio', alinhamento: 'esquerda' },
      render: (p) => <Titulo {...p} />,
    },
    Texto: {
      label: 'Texto',
      defaultProps: { fundo: '#1B261F', texto: 'Escreva aqui. Separe os parágrafos com uma linha em branco.', alinhamento: 'esquerda' },
      render: (p) => <Texto {...p} />,
    },
    Imagem: {
      label: 'Foto',
      defaultProps: { fundo: '#1B261F', foto: '/site/entrada.webp', descricao: '', formato: 'paisagem' },
      render: (p) => <Imagem {...p} />,
    },
    Galeria: {
      label: 'Galeria de fotos',
      defaultProps: { ancora: '', fundo: '#1B261F', titulo: 'Galeria', estilo: 'grade', fotos: [{ foto: '/site/salao-bandeirinhas.webp', descricao: '' }, { foto: '/site/entrada.webp', descricao: '' }, { foto: '/site/saladas.webp', descricao: '' }] },
      render: (p) => <Galeria {...p} />,
    },
    Botao: {
      label: 'Botão',
      defaultProps: { fundo: '#1B261F', texto: 'Fale com a gente', destino: 'whatsapp', ancora: 'eventos', link: '', alinhamento: 'esquerda' },
      render: ({ puck, ...p }) => <Botao {...p} whatsapp={raizDe(puck.metadata).whatsappEventos} />,
    },
    ListaPrecos: {
      label: 'Lista de preços',
      defaultProps: { ancora: '', fundo: '#1B261F', titulo: 'Preços', subtitulo: '', itens: [{ nome: 'Novo item', detalhe: '', preco: null, unidade: 'por pessoa' }], nota: '' },
      render: (p) => <ListaPrecos {...p} />,
    },
    Eventos: {
      label: 'Eventos e calculadora',
      defaultProps: {
        ancora: 'eventos', fundo: '#1B261F', titulo: 'Vai comemorar?', texto: '', chamada: 'Conta pra gente o que você está planejando. A conversa continua pelo WhatsApp.',
        salao: null, capacidadeSalao: 70, minimoPessoas: 20, bebidasPorPessoa: null, inclusoSalao: '', notaBuffets: '', buffets: [], adicionais: [], fotos: [],
      },
      render: ({ puck, ...p }) => <Eventos {...p} whatsapp={raizDe(puck.metadata).whatsappEventos} />,
    },
    Contato: {
      label: 'Contato e mapa',
      defaultProps: { ancora: 'contato', fundo: '#1B261F', titulo: 'Contato', mostrarMapa: 'sim' },
      render: ({ puck, ...p }) => <Contato {...p} raiz={raizDe(puck.metadata)} />,
    },
    Colunas: {
      label: 'Duas colunas',
      defaultProps: { fundo: '#1B261F', esquerda: [], direita: [] },
      fields: CAMPOS_COLUNAS,
      render: ({ esquerda, direita }) => {
        // Slots: o Puck entrega cada coluna como um componente que desenha os blocos dela.
        const Esquerda = esquerda as unknown as () => React.ReactNode;
        const Direita = direita as unknown as () => React.ReactNode;
        return <Colunas esquerda={<Esquerda />} direita={<Direita />} />;
      },
    },
    Espaco: {
      label: 'Espaço',
      defaultProps: { fundo: '#1B261F', altura: 'medio' },
      render: (p) => <Espaco {...p} />,
    },
  },
};
