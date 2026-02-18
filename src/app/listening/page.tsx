"use client";

import { useState, useRef } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Headphones,
} from "lucide-react";

interface AudioTrack {
  id: string;
  title: string;
  source: string;
  category: string;
  level: string;
  filePath: string;
}

// These map to your actual audio files in the workspace
const audioTracks: AudioTrack[] = [
  // JLPT 日本語そうまとめN5 Audio Files
  { id: "soumatome-1", title: "日本語そうまとめN5 — Track 1", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/1.mp3" },
  { id: "soumatome-2", title: "日本語そうまとめN5 — Track 2", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/2.mp3" },
  { id: "soumatome-3", title: "日本語そうまとめN5 — Track 3", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/3.mp3" },
  { id: "soumatome-4", title: "日本語そうまとめN5 — Track 4", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/4.mp3" },
  { id: "soumatome-5", title: "日本語そうまとめN5 — Track 5", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/5.mp3" },
  { id: "soumatome-6", title: "日本語そうまとめN5 — Track 6", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/6.mp3" },
  { id: "soumatome-7", title: "日本語そうまとめN5 — Track 7", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/7.mp3" },
  { id: "soumatome-8", title: "日本語そうまとめN5 — Track 8", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/8.mp3" },
  { id: "soumatome-9", title: "日本語そうまとめN5 — Track 9", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/9.mp3" },
  { id: "soumatome-10", title: "日本語そうまとめN5 — Track 10", source: "日本語そうまとめN5", category: "Listening", level: "N5", filePath: "/api/audio/10.mp3" },
];

export default function ListeningPage() {
  const [activeTrack, setActiveTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const audioRef = useRef<HTMLAudioElement>(null);

  const playTrack = (track: AudioTrack) => {
    setActiveTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const filteredTracks = filter === "all"
    ? audioTracks
    : audioTracks.filter((t) => t.source.toLowerCase().includes(filter));

  const sources = [...new Set(audioTracks.map((t) => t.source))];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Headphones className="text-pink-400" />
          Listening Practice
        </h1>
        <p className="text-gray-400 mt-2">
          Audio from JLPT Official Practice Books and Minna no Nihongo
        </p>
      </div>

      {/* Source Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-lg text-sm transition-colors ${
            filter === "all" ? "bg-pink-500 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
        >
          All
        </button>
        {sources.map((source) => (
          <button
            key={source}
            onClick={() => setFilter(source.toLowerCase())}
            className={`px-3 py-1 rounded-lg text-sm transition-colors ${
              filter === source.toLowerCase()
                ? "bg-pink-500 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {source}
          </button>
        ))}
      </div>

      {/* Track List */}
      <div className="space-y-2">
        {filteredTracks.map((track) => (
          <button
            key={track.id}
            onClick={() => playTrack(track)}
            className={`w-full text-left px-5 py-4 rounded-xl border transition-all ${
              activeTrack?.id === track.id
                ? "border-pink-500/50 bg-pink-500/10"
                : "border-gray-800 bg-gray-900 hover:border-gray-700 hover:bg-gray-800/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    activeTrack?.id === track.id && isPlaying
                      ? "bg-pink-500 text-white"
                      : "bg-gray-800 text-gray-400"
                  }`}
                >
                  {activeTrack?.id === track.id && isPlaying ? (
                    <Pause size={16} />
                  ) : (
                    <Play size={16} className="ml-0.5" />
                  )}
                </div>
                <div>
                  <p className="font-medium">{track.title}</p>
                  <p className="text-xs text-gray-500">{track.source}</p>
                </div>
              </div>
              <span className="text-xs bg-gray-800 px-2 py-1 rounded text-green-400">
                {track.level}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Audio Player */}
      {activeTrack && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 p-4 z-50">
          <audio
            ref={audioRef}
            src={activeTrack.filePath}
            onTimeUpdate={() => {
              if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
            }}
            onLoadedMetadata={() => {
              if (audioRef.current) setDuration(audioRef.current.duration);
            }}
            onEnded={() => setIsPlaying(false)}
            autoPlay
          />
          <div className="max-w-4xl mx-auto space-y-3">
            {/* Track info */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-white font-medium truncate">
                {activeTrack.title}
              </span>
              <span className="text-gray-500 shrink-0">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Progress bar */}
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={(e) => {
                const time = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = time;
                setCurrentTime(time);
              }}
              className="w-full h-1 accent-pink-500 cursor-pointer"
            />

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={togglePlay} className="p-2 rounded-full bg-pink-500 hover:bg-pink-600 text-white">
                  {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsMuted(!isMuted)}>
                  {isMuted ? <VolumeX size={18} className="text-gray-400" /> : <Volume2 size={18} className="text-gray-400" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVolume(v);
                    setIsMuted(v === 0);
                    if (audioRef.current) audioRef.current.volume = v;
                  }}
                  className="w-20 h-1 accent-pink-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h3 className="font-bold mb-2">📂 How to add your audio files</h3>
        <p className="text-sm text-gray-400">
          Copy your MP3/MP4 audio files from the study materials into the{" "}
          <code className="bg-gray-800 px-1.5 py-0.5 rounded text-pink-400">public/audio/</code>{" "}
          folder in this project. The player will pick them up automatically.
        </p>
        <div className="mt-3 text-xs text-gray-600 space-y-1">
          <p>• JLPT Practice Book MP3s → public/audio/</p>
          <p>• Minna no Nihongo MP4s → public/audio/</p>
        </div>
      </div>
    </div>
  );
}
