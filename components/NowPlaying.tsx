import React from 'react';
import {
  AlertCircle,
  ExternalLink,
  Heart,
  Pause,
  Play,
  Radio,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RadioStation } from '../services/radioBrowserService';
import MediaLogo from './MediaLogo';

interface NowPlayingProps {
  station: RadioStation | null;
  isPlaying: boolean;
  volume: number;
  audioError?: string | null;
  isFavorite: boolean;
  onPlayPause: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleFavorite: () => void;
}

const statusLabel = (isPlaying: boolean, audioError?: string | null) => {
  if (audioError) return { text: 'Stream error', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' };
  if (isPlaying) return { text: 'Streaming', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' };
  return { text: 'Paused', color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300' };
};

const NowPlaying: React.FC<NowPlayingProps> = ({
  station,
  isPlaying,
  volume,
  audioError,
  isFavorite,
  onPlayPause,
  onVolumeChange,
  onToggleFavorite,
}) => {
  if (!station) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-ghana-red/10 flex items-center justify-center mx-auto mb-3">
          <Radio className="w-7 h-7 text-ghana-red" />
        </div>
        <h3 className="font-bold text-gray-900 dark:text-white">Nothing playing yet</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Pick any station from the directory to start listening.
        </p>
      </div>
    );
  }

  const status = statusLabel(isPlaying, audioError);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="bg-gradient-to-r from-ghana-red to-red-800 px-5 py-4 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`absolute inline-flex h-full w-full rounded-full bg-white opacity-70 ${isPlaying && !audioError ? 'animate-ping' : ''}`} />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
          </span>
          <span className="font-bold text-xs uppercase tracking-[0.18em]">Now Playing</span>
        </div>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
          {isPlaying && !audioError ? 'ON AIR' : 'READY'}
        </span>
      </div>

      <div className="p-5">
        <div className="flex gap-4">
          <MediaLogo
            src={station.logo}
            name={station.name}
            className="w-20 h-20 rounded-xl shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-gray-900 dark:text-white leading-tight truncate">
                {station.name}
              </h3>
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={isFavorite ? 'Remove from saved stations' : 'Save station'}
                title={isFavorite ? 'Remove from saved' : 'Save station'}
                className={`shrink-0 rounded-lg p-1.5 transition-colors ${
                  isFavorite
                    ? 'text-ghana-red bg-red-50 dark:bg-red-900/20'
                    : 'text-gray-400 hover:text-ghana-red hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-0.5">
              {station.category} · {station.region !== 'Other' ? station.region : 'Ghana'}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${status.color}`}>
                {status.text}
              </span>
              {station.bitrate > 0 && (
                <span className="rounded-full bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-[11px] text-gray-600 dark:text-gray-300">
                  {station.bitrate} kbps
                </span>
              )}
              {station.codec && (
                <span className="rounded-full bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-[11px] uppercase text-gray-600 dark:text-gray-300">
                  {station.codec}
                </span>
              )}
            </div>
          </div>
        </div>

        {audioError && (
          <div className="mt-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/15 p-3 flex gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs text-red-700 dark:text-red-300">{audioError}</p>
              {station.homepage && (
                <a
                  href={station.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-300 hover:underline"
                >
                  Visit the station website <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center gap-4">
          <button
            type="button"
            onClick={onPlayPause}
            aria-label={isPlaying ? 'Pause station' : 'Play station'}
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              isPlaying
                ? 'bg-ghana-red text-white hover:bg-red-700'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>

          <div className="flex-1 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onVolumeChange(volume === 0 ? 80 : 0)}
              aria-label={volume === 0 ? 'Unmute' : 'Mute'}
              className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
            >
              {volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={event => onVolumeChange(Number(event.target.value))}
              aria-label="Radio volume"
              className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-ghana-red"
            />
            <span className="text-xs tabular-nums text-gray-500 dark:text-gray-400 w-8 text-right">{volume}%</span>
          </div>
        </div>

        {station.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {station.tags.slice(0, 5).map(tag => (
              <span key={tag} className="rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-2 py-0.5 text-[11px]">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NowPlaying;
