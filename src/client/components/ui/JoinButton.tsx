import { JOIN_LINK } from '@/data/navigation';
import { Button } from './Button';

interface JoinButtonProps {
  className?: string;
  onClick?: () => void;
}

/**
 * Bouton « Nous rejoindre » unique, utilisé à l'identique sur toutes les pages
 * (header, menu mobile, heroes, appel à l'adhésion) pour garder une cohérence visuelle.
 */
export function JoinButton({ className, onClick }: JoinButtonProps) {
  return (
    <Button to={JOIN_LINK.path} onClick={onClick} className={className}>
      {JOIN_LINK.label}
    </Button>
  );
}
