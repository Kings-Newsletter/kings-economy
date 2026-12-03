/**
 * Cartão de resultado para compartilhar (1080 x 1350, formato retrato das redes).
 * Desenhado num <canvas> no navegador, com as cores da marca. Nenhuma imagem sai do
 * aparelho: o leitor compartilha pelo próprio celular ou baixa o arquivo.
 */

export interface ShareCardContent {
  /** Linha pequena no topo: "VOCÊ É O COPOM" */
  kicker: string;
  /** Resultado em destaque: "Pouso suave" ou "82%" */
  big: string;
  /** Uma ou duas frases de contexto */
  detail: string;
  /** Endereço relativo da página, para o leitor seguir: '/economy/simulador/copom' */
  path: string;
  /** Nome do arquivo, sem extensão */
  fileName: string;
}

const W = 1080;
const H = 1350;
const GREEN = '#064E46';
const YELLOW = '#F5C518';
const DISPLAY = "'Space Grotesk', system-ui, sans-serif";
const SANS = "'IBM Plex Sans', system-ui, sans-serif";
const MONO = "'IBM Plex Mono', monospace";

const wrap = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
};

/** Coroa simples, no espírito do logo (coroa branca sobre verde). */
const crown = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.8);
  ctx.lineTo(x, y + s * 0.15);
  ctx.lineTo(x + s * 0.3, y + s * 0.45);
  ctx.lineTo(x + s * 0.6, y);
  ctx.lineTo(x + s * 0.9, y + s * 0.45);
  ctx.lineTo(x + s * 1.2, y + s * 0.15);
  ctx.lineTo(x + s * 1.2, y + s * 0.8);
  ctx.closePath();
  ctx.fill();
};

export const drawShareCard = async (c: ShareCardContent): Promise<Blob> => {
  try {
    await Promise.all([
      document.fonts.load(`700 80px ${DISPLAY}`),
      document.fonts.load(`400 40px ${SANS}`),
      document.fonts.load(`500 36px ${MONO}`),
    ]);
  } catch {
    /* segue com a fonte reserva */
  }
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível');

  ctx.fillStyle = GREEN;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(0, H - 18, W, 18);

  ctx.fillStyle = '#ffffff';
  crown(ctx, 90, 100, 60);
  ctx.font = `700 54px ${DISPLAY}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText("King's Economy", 180, 150);

  ctx.fillStyle = YELLOW;
  ctx.font = `500 36px ${MONO}`;
  ctx.fillText(c.kicker.toUpperCase(), 90, 400);

  ctx.fillStyle = '#ffffff';
  let size = 150;
  ctx.font = `700 ${size}px ${DISPLAY}`;
  while (size > 70 && wrap(ctx, c.big, W - 180).length > 2) {
    size -= 10;
    ctx.font = `700 ${size}px ${DISPLAY}`;
  }
  let y = 400 + size * 1.15;
  for (const line of wrap(ctx, c.big, W - 180)) {
    ctx.fillText(line, 90, y);
    y += size * 1.05;
  }

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = `400 44px ${SANS}`;
  y += 40;
  for (const line of wrap(ctx, c.detail, W - 180).slice(0, 6)) {
    ctx.fillText(line, 90, y);
    y += 62;
  }

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `400 34px ${SANS}`;
  ctx.fillText(`kingsnewsletter.com${c.path}`, 90, H - 90);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Falha ao gerar a imagem'))), 'image/png')
  );
};

/** Compartilha pelo menu do aparelho quando dá; senão, baixa a imagem. */
export const shareCard = async (c: ShareCardContent): Promise<'shared' | 'downloaded' | 'cancelled'> => {
  const blob = await drawShareCard(c);
  const file = new File([blob], `${c.fileName}.png`, { type: 'image/png' });
  const url = `https://kingsnewsletter.com${c.path}`;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: "King's Economy", text: `${c.big}. ${c.detail} ${url}` });
      return 'shared';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
    }
  }
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 2000);
  return 'downloaded';
};
