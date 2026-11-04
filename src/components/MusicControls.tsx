import React, { useEffect, useState } from 'react';
import { music, type MusicSnapshot } from '../lib/musicManager';
import { sounds } from '../lib/soundUtils';
import { cn } from '../lib/utils';

interface MusicControlsProps {
  className?: string;
  showTrack?: boolean;
}

export const MusicControls: React.FC<MusicControlsProps> = ({ className, showTrack = false }) => {
  const [state, setState] = useState<MusicSnapshot>(() => music.getSnapshot());

  useEffect(() => music.subscribe(setState), []);

  const toggle = () => {
    sounds.play('click');
    if (state.enabled && !state.playing) {
      void music.start();
      return;
    }
    void music.toggle();
  };

  const next = () => {
    sounds.play('click');
    void music.next();
  };

  const label = !state.enabled ? '♫ MUSIC OFF' : state.playing ? '♫ MUSIC ON' : '♫ START MUSIC';

  return (
    <div
      data-music-controls
      data-current-track={state.track.id}
      className={cn('flex items-center gap-1', className)}
      title={`Now playing: ${state.track.title}`}
    >
      {showTrack && (
        <span className="max-w-44 truncate px-2 text-[8px] font-mono tracking-wider text-primary/80">
          {state.track.title}
        </span>
      )}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={state.enabled}
        className={cn(
          'px-3 py-1 text-[10px] rounded-sm border font-display tracking-wider transition-colors whitespace-nowrap',
          state.enabled
            ? 'border-primary/50 bg-primary/10 text-primary'
            : 'border-danger bg-danger/10 text-danger',
        )}
      >
        {label}
      </button>
      <button
        type="button"
        onClick={next}
        disabled={!state.enabled}
        aria-label={`Next music track. Current track: ${state.track.title}`}
        className="px-2 py-1 text-xs rounded-sm border border-border text-muted-foreground hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-30 font-display transition-colors"
      >
        ≫
      </button>
    </div>
  );
};
