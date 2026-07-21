"use client";

import { useState } from "react";
import { motion as motion2, AnimatePresence } from "framer-motion";
import { Camera, Play, Sparkles, Heart, ExternalLink, Image as ImageIcon } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/SocialIcons";

import { PhotoItem, initialPhotos } from "@/data/photos";
import { ReelItem, initialReels } from "@/data/reels";

interface PhonetasticVisionsProps {
  initialPhotosList?: PhotoItem[];
  initialReelsList?: ReelItem[];
}

export default function PhonetasticVisions({ 
  initialPhotosList = initialPhotos, 
  initialReelsList = initialReels 
}: PhonetasticVisionsProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  
  const displayPhotos = initialPhotosList;
  const displayReels = initialReelsList;

  return (
    <section id="photography" className="py-20 border-b border-slate-900/60 relative overflow-hidden">
      
      {/* Glow decorators */}
      <div className="absolute top-[40%] right-[-10%] w-80 h-80 rounded-full bg-pink-500/5 blur-[140px] pointer-events-none -z-10 animate-pulse-glow" style={{ animationDelay: '-2s' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="flex flex-col items-center justify-center text-center mb-16">
          <motion2.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2"
          >
            <Camera className="w-4 h-4" />
            Phonetastic Visions
          </motion2.div>
          
          <motion2.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight"
          >
            Capturing Stories Through <span className="text-cyan-400">Mobile Lenses</span>
          </motion2.h2>
          
          <motion2.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-slate-400 text-sm max-w-lg mt-3 mx-auto leading-relaxed"
          >
            A dedicated space for visual storytelling, creative editing, and capturing life’s transient moments using smartphone photography.
          </motion2.p>
        </div>

        {/* Instagram Profile Widget */}
        <motion2.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto mb-16 p-6 rounded-2xl glass border border-slate-900 flex flex-col md:flex-row items-center md:justify-between gap-6"
        >
          <div className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[3px] shadow-lg shadow-pink-500/10">
              <div className="relative w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-heading text-xl font-black text-cyan-400">
                PV
              </div>
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-white flex items-center gap-2 justify-center md:justify-start">
                @phonetastic_visions_
                <span className="text-[10px] uppercase font-bold tracking-widest text-pink-400 bg-pink-950/20 px-2 py-0.5 rounded-full border border-pink-500/10">
                  Creator
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 max-w-md font-medium leading-relaxed">
                Capturing aesthetic frames • Light & Shadow • Edited in Lightroom Mobile. Curated by Bhuvana Mohan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-shrink-0">
            <a
              href="https://www.instagram.com/phonetastic_visions_/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-pink-500 to-indigo-500 hover:from-pink-400 hover:to-indigo-400 text-white text-xs font-bold rounded-lg shadow-md hover:shadow-pink-500/20 transition-all duration-300"
            >
              <Instagram className="w-4 h-4" />
              Follow on Instagram
            </a>
          </div>
        </motion2.div>

        {/* Masonry Image Gallery */}
        <div className="mb-20">
          <div className="flex items-center gap-2 mb-6">
            <ImageIcon className="w-4 h-4 text-cyan-400" />
            <h3 className="font-heading text-lg font-bold text-white">Featured Gallery</h3>
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {displayPhotos.map((photo) => (
              <motion2.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                onClick={() => setSelectedPhoto(photo)}
                className="break-inside-avoid relative rounded-xl border border-slate-900 overflow-hidden cursor-zoom-in group shadow-md"
              >
                {/* Photo image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Cover overlay details on hover */}
                <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-bold">
                    {photo.category}
                  </span>
                  <h4 className="font-heading text-sm font-bold text-white mt-1">
                    {photo.title}
                  </h4>
                  <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400/20" />
                      {photo.likes}
                    </span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                      Zoom <Sparkles className="w-3 h-3 text-cyan-400" />
                    </span>
                  </div>
                </div>
              </motion2.div>
            ))}
          </div>
        </div>

        {/* Featured Reels Grid */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Play className="w-4 h-4 text-indigo-400 fill-indigo-400/20 animate-pulse" />
            <h3 className="font-heading text-lg font-bold text-white">Featured Reels</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {displayReels.map((reel, index) => (
              <motion2.a
                key={reel.id}
                href={reel.instagramUrl || "https://www.instagram.com/phonetastic_visions_/"}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative rounded-xl border border-slate-900 bg-slate-950 overflow-hidden flex flex-col aspect-[9/16] shadow-md hover:border-pink-500/20 transition-all duration-300"
              >
                {/* Reels Thumbnail */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={reel.coverUrl}
                  alt={reel.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Visual Cover Elements */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex flex-col justify-between p-5">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold bg-slate-950/80 px-2 py-0.5 rounded-full border border-slate-900 backdrop-blur-sm">
                      {reel.duration}
                    </span>
                    <span className="text-[10px] font-bold text-pink-400 bg-pink-950/80 px-2.5 py-0.5 rounded-full border border-pink-500/10 backdrop-blur-sm flex items-center gap-1">
                      <Instagram className="w-3 h-3" /> Reels
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-full bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mx-auto opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 shadow-md">
                      <Play className="w-5 h-5 text-pink-400 fill-pink-400" />
                    </div>
                    <h4 className="font-heading text-xs font-semibold text-white leading-relaxed text-center group-hover:text-pink-400 transition-colors line-clamp-2">
                      {reel.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 text-center">
                      {reel.views} Views
                    </p>
                  </div>
                </div>
              </motion2.a>
            ))}
          </div>
        </div>

        {/* CTA Explore Button */}
        <div className="flex justify-center mt-12">
          <a
            href="https://www.instagram.com/phonetastic_visions_/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 border border-slate-800 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-400 rounded-lg bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300 text-sm font-semibold"
          >
            Explore More Photography
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Photo Detail Modal (Popup) */}
        <AnimatePresence>
          {selectedPhoto && (
            <motion2.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPhoto(null)}
              className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion2.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl border border-slate-900 bg-slate-950 flex flex-col sm:flex-row shadow-2xl"
              >
                {/* Photo Left */}
                <div className="relative flex-grow flex items-center justify-center bg-black min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedPhoto.url}
                    alt={selectedPhoto.title}
                    className="max-h-[60vh] sm:max-h-[80vh] w-auto object-contain"
                  />
                </div>

                {/* Sidebar details Right */}
                <div className="w-full sm:w-80 p-6 flex flex-col justify-between border-t sm:border-t-0 sm:border-l border-slate-900/60 bg-slate-950">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center font-heading text-xs font-black text-cyan-400">
                        PV
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">@phonetastic_visions_</h4>
                        <p className="text-[9px] text-slate-500">Instagram Creator</p>
                      </div>
                    </div>

                    <hr className="border-slate-900 my-4" />

                    <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-bold">
                      {selectedPhoto.category}
                    </span>
                    <h3 className="font-heading text-base font-bold text-white mt-1">
                      {selectedPhoto.title}
                    </h3>
                    
                    <p className="text-xs text-slate-400 mt-4 leading-relaxed font-normal">
                      A visual story emphasizing light contrasts and composition angles. Shot and edited on mobile by Bhuvana Mohan.
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-900/60 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-bold text-slate-300">
                      <Heart className="w-4 h-4 text-pink-400 fill-pink-500/20" />
                      {selectedPhoto.likes} Likes
                    </span>
                    <button
                      onClick={() => setSelectedPhoto(null)}
                      className="px-3 py-1.5 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion2.div>
            </motion2.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
