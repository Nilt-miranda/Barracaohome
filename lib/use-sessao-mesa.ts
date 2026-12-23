'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { chaveSessao, sessaoExpirada } from './sessao-mesa';

export type EstadoSessao = 'carregando' | 'ativa' | 'expirada';

const EVENTOS_DE_ATIVIDADE = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;

function ler(hash: string): number | null {
  try {
    const v = Number(window.localStorage.getItem(chaveSessao(hash)));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

/** Marca atividade agora na sessão de uma mesa (também usado ao trocar de mesa pelo leitor). */
export function iniciarSessaoMesa(hash: string) {
  try { window.localStorage.setItem(chaveSessao(hash), String(Date.now())); } catch { /* sem storage: vale só a memória */ }
}

function criarSessao(hash: string) {
  let estado: 'ativa' | 'expirada' | null = null;
  let ultima = 0;
  const ouvintes = new Set<() => void>();

  const marcar = () => {
    ultima = Date.now();
    iniciarSessaoMesa(hash);
  };

  const expirar = () => {
    if (estado === 'expirada') return;
    estado = 'expirada';
    ouvintes.forEach((o) => o());
  };

  const getSnapshot = (): EstadoSessao => {
    if (estado === null) {
      const gravada = ler(hash);
      if (sessaoExpirada(gravada, Date.now())) {
        estado = 'expirada';
      } else {
        estado = 'ativa';
        marcar();
      }
    }
    return estado;
  };

  // Uma interação que chega depois do prazo não ressuscita a sessão: ela expira.
  const atividade = () => {
    if (estado !== 'ativa') return;
    const agora = Date.now();
    if (sessaoExpirada(ultima, agora)) expirar();
    else if (agora - ultima > 1000) marcar();
  };

  const conferir = () => {
    if (estado === 'ativa' && sessaoExpirada(ultima, Date.now())) expirar();
  };

  const subscribe = (ouvinte: () => void) => {
    ouvintes.add(ouvinte);
    if (ouvintes.size === 1) {
      EVENTOS_DE_ATIVIDADE.forEach((e) => window.addEventListener(e, atividade, { passive: true }));
      // Timers param com a tela apagada; ao voltar, confere na hora.
      document.addEventListener('visibilitychange', conferir);
    }
    const relogio = window.setInterval(conferir, 2000);
    return () => {
      window.clearInterval(relogio);
      ouvintes.delete(ouvinte);
      if (ouvintes.size === 0) {
        EVENTOS_DE_ATIVIDADE.forEach((e) => window.removeEventListener(e, atividade));
        document.removeEventListener('visibilitychange', conferir);
      }
    };
  };

  const renovar = () => {
    marcar();
    estado = 'ativa';
    ouvintes.forEach((o) => o());
  };

  return { subscribe, getSnapshot, renovar };
}

const noServidor = (): EstadoSessao => 'carregando';

export function useSessaoMesa(hash: string) {
  const sessao = useMemo(() => criarSessao(hash), [hash]);
  const estado = useSyncExternalStore(sessao.subscribe, sessao.getSnapshot, noServidor);
  return { estado, renovar: sessao.renovar };
}
