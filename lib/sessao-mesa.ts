// Sessão do cardápio da mesa: depois de um tempo sem interação a tela é trocada
// por "escaneie novamente", e só a leitura do QR Code da mesa reabre o cardápio.
// É controle do navegador (localStorage); o backend não conhece essa sessão.

export const SESSAO_INATIVIDADE_MS = 180_000;

export const chaveSessao = (hash: string) => `barracao_sessao_mesa_${hash}`;

/** `ultimaAtividade` null = aparelho que nunca abriu esta mesa: a sessão começa agora. */
export function sessaoExpirada(ultimaAtividade: number | null, agora: number, limite = SESSAO_INATIVIDADE_MS): boolean {
  if (ultimaAtividade === null) return false;
  return agora - ultimaAtividade > limite;
}

/** Caminho do cardápio para o QR Code lido, sempre no site atual; null se não for QR de mesa. */
export function destinoDoQrCode(texto: string): string | null {
  const hash = hashDoQrCode(texto);
  return hash ? `/mesa/${encodeURIComponent(hash)}` : null;
}

/** Hash da mesa dentro do texto lido do QR Code (a URL /mesa/<hash>), ou null se não for QR de mesa. */
export function hashDoQrCode(texto: string): string | null {
  try {
    const m = new URL(texto.trim()).pathname.match(/^\/mesa\/([^/]+)\/?$/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}
