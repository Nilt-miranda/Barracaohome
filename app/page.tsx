import { Render, type Data } from '@puckeditor/core';
import { configBase } from '../lib/blocos/config';
import { PAGINA_PADRAO } from '../lib/blocos/padrao';

// Demonstração sem back-end: mostra sempre a página padrão (lib/site.ts e lib/blocos/padrao.ts).
// No sistema completo o conteúdo publicado pelo editor vem da API.
export default function Home() {
  return <Render config={configBase} data={PAGINA_PADRAO as unknown as Data} metadata={{ raiz: PAGINA_PADRAO.root.props }} />;
}
