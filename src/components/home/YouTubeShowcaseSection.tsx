"use client";

import React, { useEffect, useState } from "react";
import { Play, Youtube, Eye, Sparkles, ExternalLink } from "lucide-react";

interface YouTubeVideoItem {
  id: number;
  youtube_url: string;
  video_id: string;
  title: string;
  description: string;
  category: string;
  views_count: number;
}

export function YouTubeShowcaseSection() {
  const [videos, setVideos] = useState<YouTubeVideoItem[]>([]);
  const [playingId, setPlayingId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/youtube-videos?featured=1")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.videos)) {
          setVideos(data.videos);
        }
      })
      .catch(() => {});
  }, []);

  if (videos.length === 0) return null;

  const handlePlay = (video: YouTubeVideoItem) => {
    setPlayingId(video.id);
    setVideos((prev) =>
      prev.map((v) => (v.id === video.id ? { ...v, views_count: (v.views_count || 0) + 1 } : v))
    );
    fetch("/api/youtube-videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "increment_view", id: video.id }),
    }).catch(() => {});
  };

  return (
    <section className="py-16 lg:py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Youtube className="w-4 h-4 text-rose-400" />
            <span>Business Growth &amp; AI Video Insights</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Watch How We Scale{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
              Smart Web &amp; AI Solutions
            </span>
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
            Explore curated demos, AI automation walkthroughs, and digital growth strategies designed to accelerate your business traffic and conversions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {videos.map((video) => {
            const isPlaying = playingId === video.id;
            const thumbUrl = `https://img.youtube.com/vi/${video.video_id}/hqdefault.jpg`;

            return (
              <div
                key={video.id}
                className="rounded-3xl bg-[#0B1120]/90 border border-slate-800 overflow-hidden shadow-2xl hover:border-blue-500/50 transition-all flex flex-col"
              >
                <div className="relative aspect-video bg-slate-950 w-full overflow-hidden">
                  {isPlaying ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${video.video_id}?autoplay=1&rel=0`}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePlay(video)}
                      className="w-full h-full relative group block text-left focus:outline-none"
                    >
                      <img
                        src={thumbUrl}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-rose-600/95 group-hover:bg-rose-500 text-white flex items-center justify-center shadow-2xl shadow-rose-600/40 group-hover:scale-110 transition-transform">
                          <Play className="w-7 h-7 ml-1 fill-current" />
                        </div>
                      </div>
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {video.category || "AI & Software"}
                      </span>
                    </button>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white leading-snug">{video.title}</h3>
                    {video.description && (
                      <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                        {video.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-mono text-cyan-300">
                      <Eye className="w-3.5 h-3.5" />
                      {video.views_count || 0} views
                    </span>
                    <a
                      href={video.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold"
                    >
                      <span>Watch on YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
