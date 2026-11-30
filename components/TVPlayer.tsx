import React, { useEffect, useRef, useState } from 'react';
import type Hls from 'hls.js';
import {
  AlertCircle,
  ExternalLink,
  Heart,
  RefreshCw,
  Tv2,
} from 'lucide-react';
import { TVChannel } from '../services/tvDirectoryService';
import MediaLogo from './MediaLogo';

interface TVPlayerProps {
  channel: TVChannel | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const hlsErrorMessage = (data: { type?: string; details?: string; networkDetails?: unknown }): string => {
  if (data.type === 'networkError') {
    return 'The public stream could not be reached. Network or CORS restrictions may block playback here.';
  }
  if (data.type === 'mediaError') {
    return 'The stream is unavailable or uses an unsupported format.';
  }
  return data.details ? `Playback failed: ${data.details}.` : 'Playback failed for this stream.';
};

const TVPlayer: React.FC<TVPlayerProps> = ({ channel, isFavorite, onToggleFavorite }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const isYouTube = Boolean(channel?.embedUrl);
  const streamUrl = channel?.streamUrl;

  useEffect(() => {
    let cancelled = false;
    setStreamError(null);
    const video = videoRef.current;
    if (!channel || isYouTube || !video || !streamUrl) return;

    hlsRef.current?.destroy();
    hlsRef.current = null;
    video.pause();

    const setupPlayback = async () => {
      const isHls = /\.m3u8(\?|$)/i.test(streamUrl);
      const nativeHls = isHls && Boolean(video.canPlayType('application/vnd.apple.mpegurl'));

      if (nativeHls) {
        video.src = streamUrl;
        video.load();
        return;
      }

      if (!isHls) {
        video.src = streamUrl;
        video.load();
        return;
      }

      // hls.js is only downloaded when a community HLS stream is actually selected.
      const { default: HlsPlayer } = await import('hls.js');
      if (cancelled) return;

      if (!HlsPlayer.isSupported()) {
        setStreamError('This browser cannot play HLS streams directly. Use the external stream link instead.');
        return;
      }

      const hls = new HlsPlayer({ enableWorker: true, capLevelToPlayerSize: true });
      hlsRef.current = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      hls.on(HlsPlayer.Events.ERROR, (_event, data) => {
        if (!data.fatal || cancelled) return;
        setStreamError(hlsErrorMessage(data));
        hls.destroy();
        if (hlsRef.current === hls) hlsRef.current = null;
      });
    };

    void setupPlayback();

    return () => {
      cancelled = true;
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [channel, isYouTube, streamUrl, retryCount]);

  if (!channel) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-10 text-center">
        <div className="w-14 h-14 rounded-full bg-ghana-red/10 flex items-center justify-center mx-auto mb-3">
          <Tv2 className="w-7 h-7 text-ghana-red" />
        </div>
        <h3 className="font-bold text-gray-900 dark:text-white">Choose a channel</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Select a broadcaster below to open its official channel or public stream.
        </p>
      </div>
    );
  }

  const isOfficial = channel.source === 'official';

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="aspect-video w-full bg-black relative">
        {isYouTube ? (
          <iframe
            key={channel.id}
            src={channel.embedUrl}
            title={`${channel.name} official YouTube channel`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : streamUrl ? (
          <video
            key={`${channel.id}-${retryCount}`}
            ref={videoRef}
            controls
            playsInline
            className="w-full h-full bg-black"
            onLoadedData={() => setStreamError(null)}
            onError={() => setStreamError('The stream could not be played here. Try the external link below.')}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-6">
            <Tv2 className="w-10 h-10 text-gray-500 mb-3" />
            <p className="text-sm font-semibold text-white">No public stream listed</p>
            <p className="text-xs text-gray-400 mt-1">Use the source link below to watch on the broadcaster's platform.</p>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start gap-3">
          <MediaLogo src={channel.logo} name={channel.name} className="w-12 h-12 rounded-xl shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{channel.name}</h3>
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={isFavorite ? 'Remove from saved channels' : 'Save channel'}
                title={isFavorite ? 'Remove from saved' : 'Save channel'}
                className={`shrink-0 rounded-lg p-1.5 transition-colors ${
                  isFavorite
                    ? 'text-ghana-red bg-red-50 dark:bg-red-900/20'
                    : 'text-gray-400 hover:text-ghana-red hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {channel.category} · {channel.region} · {channel.language}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
            isOfficial
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
          }`}>
            {isOfficial ? 'Official channel' : 'Community stream'}
          </span>
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            {isOfficial ? 'Broadcaster YouTube' : channel.sourceName}
          </span>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 leading-relaxed">
          {isOfficial
            ? 'Embedded from the broadcaster’s YouTube channel. A picture appears only while that channel is streaming; no live status is claimed here.'
            : 'Public HLS stream from a community-maintained directory. Availability can change and may be limited by the stream provider.'}
        </p>

        {streamError && (
          <div className="mt-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/15 p-3 flex gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-red-700 dark:text-red-300">{streamError}</p>
              <button
                type="button"
                onClick={() => setRetryCount(count => count + 1)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <RefreshCw className="w-3 h-3" /> Retry stream
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {channel.officialUrl && (
            <a
              href={channel.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-ghana-red hover:text-ghana-red"
            >
              {isOfficial ? 'Open on YouTube' : 'Open source page'} <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {channel.streamUrl && (
            <a
              href={channel.streamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-ghana-red hover:text-ghana-red"
            >
              Open stream <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default TVPlayer;
