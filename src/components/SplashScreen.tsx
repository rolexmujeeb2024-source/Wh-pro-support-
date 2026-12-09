import React from 'react';
import {motion} from 'motion/react';
import {ShieldCheck} from 'lucide-react';

interface SplashScreenProps {
  title: string;
  subtitle: string;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({title, subtitle}) => {
  return (
    <motion.div
      initial={{opacity: 1}}
      exit={{opacity: 0}}
      transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060b14] px-6 text-center"
    >
      <motion.div
        initial={{scale: 0.92, opacity: 0}}
        animate={{scale: 1, opacity: 1}}
        transition={{duration: 0.4, ease: [0.16, 1, 0.3, 1]}}
        className="flex flex-col items-center max-w-md"
      >
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-950/50 shadow-lg shadow-emerald-950/50">
          <ShieldCheck className="h-10 w-10 text-emerald-400" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">{subtitle}</p>
        <div className="mt-8 h-1 w-44 overflow-hidden rounded-full bg-slate-800/90">
          <motion.div
            initial={{x: '-100%'}}
            animate={{x: '100%'}}
            transition={{duration: 0.85, ease: 'easeInOut', repeat: Infinity}}
            className="h-full w-1/2 rounded-full bg-emerald-500"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
