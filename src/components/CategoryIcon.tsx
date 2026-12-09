import React from 'react';
import {
  Ban,
  Briefcase,
  Clock,
  FileWarning,
  KeyRound,
  Lock,
  PhoneCall,
  ShieldAlert,
  Smartphone,
  UserX,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{className?: string}>> = {
  ShieldAlert,
  PhoneCall,
  UserX,
  Briefcase,
  Clock,
  Ban,
  KeyRound,
  Smartphone,
  Lock,
  FileWarning,
};

export const CategoryIcon: React.FC<{name: string; className?: string}> = ({
  name,
  className = 'w-5 h-5',
}) => {
  const IconComp = ICON_MAP[name] || ShieldAlert;
  return <IconComp className={className} />;
};
