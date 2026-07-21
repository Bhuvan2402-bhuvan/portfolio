"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  alpha: number;
  speed: number;
  twinkleSpeed: number;
  twinkleDir: number;
}

export default function InteractiveStars() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let stars: Star[] = [];
    const count = 100;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    const initStars = () => {
      stars = [];
      const w = canvas.width;
      const h = canvas.height;
      for (let i = 0; i < count; i++) {
        const baseAlpha = Math.random() * 0.5 + 0.1;
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() * 1.5 + 0.5,
          baseAlpha,
          alpha: baseAlpha,
          speed: Math.random() * 0.05 + 0.01,
          twinkleSpeed: Math.random() * 0.01 + 0.003,
          twinkleDir: Math.random() > 0.5 ? 1 : -1,
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);

    // Initial setup
    handleResize();

    const animate = () => {
      // Smooth interpolation for mouse position
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;

      stars.forEach((star) => {
        // Star movement (slow drift down and right)
        star.y += star.speed;
        if (star.y > h) {
          star.y = 0;
          star.x = Math.random() * w;
        }

        // Twinkle effect
        star.alpha += star.twinkleSpeed * star.twinkleDir;
        if (star.alpha > star.baseAlpha + 0.2 || star.alpha > 0.9) {
          star.twinkleDir = -1;
        } else if (star.alpha < star.baseAlpha - 0.2 || star.alpha < 0.05) {
          star.twinkleDir = 1;
        }

        // Calculate mouse parallax offset (we only move stars slightly depending on size)
        const dx = (mouse.x - w / 2) * (star.size * 0.015);
        const dy = (mouse.y - h / 2) * (star.size * 0.015);

        // Draw star
        ctx.beginPath();
        ctx.arc(star.x - dx, star.y - dy, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 211, 238, ${star.alpha})`; // Electric cyan tints
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-30 w-full h-full"
    />
  );
}
