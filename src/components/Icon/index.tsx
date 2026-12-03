import {
  ArrowRight,
  Bell,
  Buildings,
  CalendarBlank,
  CalendarDots,
  CalendarPlus,
  Check,
  CheckCircle,
  ClipboardText,
  Clock,
  CloudArrowUp,
  DoorOpen,
  DownloadSimple,
  Eye,
  EyeSlash,
  FilePdf,
  Globe,
  GraduationCap,
  Hourglass,
  House,
  IdentificationBadge,
  Info,
  MagnifyingGlass,
  Minus,
  Moon,
  Notebook,
  PencilSimple,
  Printer,
  Plus,
  ProjectorScreen,
  ShieldCheck,
  SignOut,
  Sun,
  Trash,
  UsersThree,
  Warning,
  X,
  XCircle,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';

const icones = {
  house: House,
  'journal-text': Notebook,
  'cloud-arrow-up': CloudArrowUp,
  'calendar-plus': CalendarPlus,
  'calendar-week': CalendarDots,
  people: UsersThree,
  'clipboard-check': ClipboardText,
  'door-open': DoorOpen,
  'calendar-range': CalendarBlank,
  'person-badge': IdentificationBadge,
  bell: Bell,
  search: MagnifyingGlass,
  'exclamation-triangle': Warning,
  'file-earmark-pdf': FilePdf,
  'shield-check': ShieldCheck,
  'check-circle': CheckCircle,
  'x-circle': XCircle,
  'hourglass-split': Hourglass,
  'check-lg': Check,
  'arrow-right': ArrowRight,
  'box-arrow-right': SignOut,
  download: DownloadSimple,
  printer: Printer,
  'info-circle': Info,
  clock: Clock,
  'plus-lg': Plus,
  eye: Eye,
  'eye-slash': EyeSlash,
  pencil: PencilSimple,
  trash: Trash,
  'dash-lg': Minus,
  projector: ProjectorScreen,
  building: Buildings,
  'x-lg': X,
  mortarboard: GraduationCap,
  globe: Globe,
  sun: Sun,
  moon: Moon,
} satisfies Record<string, PhosphorIcon>;

export type IconName = keyof typeof icones;

const tracoSimples = new Set<IconName>(['check-lg', 'x-lg', 'plus-lg', 'dash-lg', 'arrow-right']);

interface IconProps {
  name: IconName;
  className?: string;
  label?: string;
  tamanho?: number | string;
}

export default function Icon({ name, className = '', label, tamanho = '1.15em' }: IconProps) {
  const Componente = icones[name];
  return (
    <Componente
      size={tamanho}
      weight={tracoSimples.has(name) ? 'bold' : 'duotone'}
      className={`icone ${className}`}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  );
}
