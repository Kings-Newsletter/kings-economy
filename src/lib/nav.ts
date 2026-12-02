import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CandlestickChart,
  Compass,
  FileText,
  Gavel,
  GraduationCap,
  Landmark,
  Megaphone,
  Wallet,
} from 'lucide-react';
import { copomSimHref, explainersHref, exploreHref, pageHref } from './routes';

/** Seções do portal: menu do topo, rodapé, painel "Mais" da barra inferior e busca. */
export const NAV_LINKS: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: '#saiu-o-dado', label: 'Saiu o dado', icon: Megaphone },
  { href: '#agenda', label: 'Agenda', icon: CalendarDays },
  { href: '#do-zero', label: 'Do zero', icon: GraduationCap },
  { href: '#indicadores', label: 'Indicadores', icon: BarChart3 },
  { href: explainersHref(), label: 'Explicadores', icon: FileText },
  { href: copomSimHref(), label: 'Simulador', icon: Gavel },
  { href: pageHref('no-seu-bolso'), label: 'No seu bolso', icon: Wallet },
  { href: pageHref('mercados'), label: 'Mercados', icon: CandlestickChart },
  { href: pageHref('dinheiro-publico'), label: 'Dinheiro público', icon: Landmark },
  { href: pageHref('glossario'), label: 'Glossário', icon: BookOpen },
  { href: exploreHref(), label: 'Explorar', icon: Compass },
];
