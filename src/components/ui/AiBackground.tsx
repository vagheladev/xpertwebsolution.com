"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  DEFAULT_FRONT_EFFECT_CONFIG,
  FRONT_EFFECT_THEME_PALETTES,
  parseFrontEffectFromSettings,
  type FrontEffectConfig,
} from "@/lib/front-effect-config";

const STORAGE_KEY = "xws_front_effect_config";

interface AiCanvasProps {
  config: FrontEffectConfig;
  contained?: boolean;
}

export function AiInteractiveCanvas({ config, contained = false }: AiCanvasProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!config.enabled) return;

    const bgCanvas = bgCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!bgCanvas || !fxCanvas) return;

    const bgCtx = bgCanvas.getContext("2d");
    const fxCtx = fxCanvas.getContext("2d");
    if (!bgCtx || !fxCtx) return;

    const palette =
      FRONT_EFFECT_THEME_PALETTES[config.theme] ||
      FRONT_EFFECT_THEME_PALETTES.aurora_ai;

    let animationFrameId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const getBounds = () => {
      if (contained && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        return {
          w: Math.max(rect.width, 300),
          h: Math.max(rect.height, 220),
          left: rect.left,
          top: rect.top,
        };
      }
      return {
        w: window.innerWidth,
        h: window.innerHeight,
        left: 0,
        top: 0,
      };
    };

    let bounds = getBounds();
    let width = bounds.w;
    let height = bounds.h;

    const resize = () => {
      bounds = getBounds();
      width = bounds.w;
      height = bounds.h;
      [bgCanvas, fxCanvas].forEach((c) => {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
      });
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Intensity tuning
    const densityMultiplier =
      config.intensity === "subtle"
        ? 0.55
        : config.intensity === "balanced"
        ? 0.85
        : 1.25;

    // 1. Neural Constellation Nodes
    const baseCount = contained
      ? 26
      : Math.floor(Math.min(width, 1600) / 22);
    const nodeCount = Math.max(18, Math.round(baseCount * densityMultiplier));
    const maxDistance =
      config.intensity === "super_active" ? 165 : config.intensity === "balanced" ? 145 : 120;

    const nodeColors = [palette.primaryRgb, palette.secondaryRgb, palette.accentRgb];

    const nodes = Array.from({ length: nodeCount }, (_, idx) => {
      const isHub = idx % 7 === 0;
      const speed = config.intensity === "super_active" ? 0.72 : 0.48;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        radius: isHub ? Math.random() * 1.6 + 2.8 : Math.random() * 1.8 + 1.1,
        rgb: nodeColors[idx % nodeColors.length],
        pulse: Math.random() * Math.PI * 2,
        isHub,
      };
    });

    // 2. Synaptic Traveling Pulses along edges
    const pulsePackets: Array<{
      fromIdx: number;
      toIdx: number;
      progress: number;
      speed: number;
      rgb: string;
    }> = [];

    // 3. AI Data Matrix / Comet Streams
    const streamCount = contained
      ? 8
      : config.intensity === "super_active"
      ? 26
      : config.intensity === "balanced"
      ? 16
      : 9;
    const glyphs = ["01", "AI", "λ", "◈", "10", "⚡", "∑", "▸"];
    const streams = Array.from({ length: streamCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.65 + Math.random() * (config.intensity === "super_active" ? 1.6 : 1.0),
      length: 45 + Math.random() * 75,
      glyph: glyphs[idx % glyphs.length],
      rgb: nodeColors[idx % nodeColors.length],
      alpha: 0.14 + Math.random() * 0.2,
    }));

    // 4. Interactive Mouse State + Trail Particles + Click Ripples
    const mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      active: false,
      lastTrailX: 0,
      lastTrailY: 0,
    };

    const trailParticles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
      rgb: string;
    }> = [];

    const ripples: Array<{
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
      rgb: string;
    }> = [];

    const spawnTrail = (x: number, y: number, count = 2) => {
      for (let i = 0; i < count; i++) {
        trailParticles.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4 - 0.3,
          life: 1,
          maxLife: 24 + Math.random() * 18,
          size: 1.5 + Math.random() * 2.2,
          rgb: nodeColors[Math.floor(Math.random() * nodeColors.length)],
        });
      }
      if (trailParticles.length > 90) {
        trailParticles.splice(0, trailParticles.length - 90);
      }
    };

    const handlePointerMove = (clientX: number, clientY: number) => {
      const rect = contained && containerRef.current
        ? containerRef.current.getBoundingClientRect()
        : { left: 0, top: 0 };
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      if (contained && (localX < 0 || localY < 0 || localX > width || localY > height)) {
        mouse.active = false;
        return;
      }
      mouse.targetX = localX;
      mouse.targetY = localY;
      mouse.active = true;

      const dx = localX - mouse.lastTrailX;
      const dy = localY - mouse.lastTrailY;
      if (dx * dx + dy * dy > 36) {
        spawnTrail(localX, localY, config.intensity === "super_active" ? 2 : 1);
        mouse.lastTrailX = localX;
        mouse.lastTrailY = localY;
      }
    };

    const handlePointerClick = (clientX: number, clientY: number) => {
      if (!config.mouseEnabled) return;
      const rect = contained && containerRef.current
        ? containerRef.current.getBoundingClientRect()
        : { left: 0, top: 0 };
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      if (contained && (localX < 0 || localY < 0 || localX > width || localY > height)) {
        return;
      }

      ripples.push({
        x: localX,
        y: localY,
        radius: 6,
        maxRadius: contained ? 110 : 180,
        alpha: 0.75,
        rgb: palette.primaryRgb,
      });
      ripples.push({
        x: localX,
        y: localY,
        radius: 2,
        maxRadius: contained ? 75 : 120,
        alpha: 0.55,
        rgb: palette.accentRgb,
      });

      // Radial particle burst on click
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.2;
        const spd = 1.6 + Math.random() * 2.2;
        trailParticles.push({
          x: localX,
          y: localY,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life: 1,
          maxLife: 32,
          size: 2.2,
          rgb: nodeColors[i % nodeColors.length],
        });
      }

      // Gently push nearby neural nodes outward
      for (const node of nodes) {
        const dx = node.x - localX;
        const dy = node.y - localY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0 && dist < 170) {
          const force = (1 - dist / 170) * 1.4;
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
        }
      }
    };

    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onMouseDown = (e: MouseEvent) => handlePointerClick(e.clientX, e.clientY);
    const onMouseLeave = () => {
      mouse.active = false;
    };

    const targetEl: Window | HTMLElement =
      contained && containerRef.current ? containerRef.current : window;

    targetEl.addEventListener("mousemove", onMouseMove as EventListener);
    targetEl.addEventListener("mousedown", onMouseDown as EventListener);
    targetEl.addEventListener("touchmove", onTouchMove as EventListener, { passive: true });
    if (contained && containerRef.current) {
      containerRef.current.addEventListener("mouseleave", onMouseLeave);
    } else {
      window.addEventListener("blur", onMouseLeave);
    }

    let frameTick = 0;

    const render = () => {
      frameTick++;
      bgCtx.clearRect(0, 0, width, height);
      fxCtx.clearRect(0, 0, width, height);

      // Smooth cursor interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.16;
      mouse.y += (mouse.targetY - mouse.y) * 0.16;

      // A. Subtle sweeping quantum scanner wave on background
      if (config.matrixStreamsEnabled) {
        const scanY = ((frameTick * 1.2) % (height + 240)) - 120;
        const scanGrad = bgCtx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
        scanGrad.addColorStop(0, "rgba(0,0,0,0)");
        scanGrad.addColorStop(0.5, `rgba(${palette.primaryRgb}, 0.06)`);
        scanGrad.addColorStop(1, "rgba(0,0,0,0)");
        bgCtx.fillStyle = scanGrad;
        bgCtx.fillRect(0, scanY - 60, width, 120);

        // AI Data Matrix Comet Streams
        bgCtx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        for (const st of streams) {
          st.y += st.vy;
          if (st.y - st.length > height) {
            st.y = -20;
            st.x = Math.random() * width;
          }
          const grad = bgCtx.createLinearGradient(st.x, st.y - st.length, st.x, st.y);
          grad.addColorStop(0, `rgba(${st.rgb}, 0)`);
          grad.addColorStop(1, `rgba(${st.rgb}, ${st.alpha})`);
          bgCtx.strokeStyle = grad;
          bgCtx.lineWidth = 1.2;
          bgCtx.beginPath();
          bgCtx.moveTo(st.x, st.y - st.length);
          bgCtx.lineTo(st.x, st.y);
          bgCtx.stroke();

          bgCtx.fillStyle = `rgba(${st.rgb}, ${Math.min(st.alpha + 0.18, 0.55)})`;
          bgCtx.fillText(st.glyph, st.x - 5, st.y + 10);
        }
      }

      // B. Neural Network Constellation + Synaptic Pulses
      if (config.neuralNetEnabled) {
        for (let i = 0; i < nodes.length; i++) {
          const nodeA = nodes[i];

          // Gentle velocity damping back to nominal cruise speed
          const maxSpd = config.intensity === "super_active" ? 0.9 : 0.6;
          if (Math.abs(nodeA.vx) > maxSpd) nodeA.vx *= 0.97;
          if (Math.abs(nodeA.vy) > maxSpd) nodeA.vy *= 0.97;

          // Magnetic cursor attraction
          if (config.mouseEnabled && mouse.active) {
            const mdx = mouse.x - nodeA.x;
            const mdy = mouse.y - nodeA.y;
            const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
            if (mDist > 28 && mDist < 200) {
              const pull = (1 - mDist / 200) * 0.032;
              nodeA.vx += (mdx / mDist) * pull;
              nodeA.vy += (mdy / mDist) * pull;
            }
          }

          nodeA.x += nodeA.vx;
          nodeA.y += nodeA.vy;

          if (nodeA.x < 0 || nodeA.x > width) {
            nodeA.vx *= -1;
            nodeA.x = Math.max(0, Math.min(width, nodeA.x));
          }
          if (nodeA.y < 0 || nodeA.y > height) {
            nodeA.vy *= -1;
            nodeA.y = Math.max(0, Math.min(height, nodeA.y));
          }

          nodeA.pulse += 0.035;

          // Draw connections to neighbor nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const nodeB = nodes[j];
            const dx = nodeA.x - nodeB.x;
            const dy = nodeA.y - nodeB.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < maxDistance) {
              const alpha = (1 - dist / maxDistance) * 0.28;
              bgCtx.beginPath();
              bgCtx.strokeStyle = `rgba(${palette.secondaryRgb}, ${alpha})`;
              bgCtx.lineWidth = nodeA.isHub || nodeB.isHub ? 1.15 : 0.75;
              bgCtx.moveTo(nodeA.x, nodeA.y);
              bgCtx.lineTo(nodeB.x, nodeB.y);
              bgCtx.stroke();

              // Periodically spawn a synaptic light packet along an active link
              if (
                frameTick % 24 === 0 &&
                pulsePackets.length < 18 &&
                Math.random() < 0.06
              ) {
                pulsePackets.push({
                  fromIdx: i,
                  toIdx: j,
                  progress: 0,
                  speed: 0.02 + Math.random() * 0.025,
                  rgb: palette.primaryRgb,
                });
              }
            }
          }

          // Connect node to active mouse cursor on FX layer for responsive glow
          if (config.mouseEnabled && mouse.active) {
            const mdx = mouse.x - nodeA.x;
            const mdy = mouse.y - nodeA.y;
            const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
            const cursorRadius = contained ? 140 : 195;
            if (mDist < cursorRadius) {
              const lineAlpha = (1 - mDist / cursorRadius) * 0.42;
              fxCtx.beginPath();
              fxCtx.strokeStyle = `rgba(${palette.primaryRgb}, ${lineAlpha})`;
              fxCtx.lineWidth = 1.05;
              fxCtx.moveTo(nodeA.x, nodeA.y);
              fxCtx.lineTo(mouse.x, mouse.y);
              fxCtx.stroke();
            }
          }

          // Draw node glow + optional orbital ring on AI Hub nodes
          const pulseR = Math.max(0.8, nodeA.radius + Math.sin(nodeA.pulse) * 0.65);
          bgCtx.beginPath();
          bgCtx.arc(nodeA.x, nodeA.y, pulseR, 0, Math.PI * 2);
          bgCtx.fillStyle = `rgba(${nodeA.rgb}, 0.85)`;
          bgCtx.shadowColor = `rgba(${nodeA.rgb}, 0.95)`;
          bgCtx.shadowBlur = nodeA.isHub ? 14 : 8;
          bgCtx.fill();
          bgCtx.shadowBlur = 0;

          if (nodeA.isHub) {
            bgCtx.beginPath();
            bgCtx.arc(
              nodeA.x,
              nodeA.y,
              pulseR + 4 + Math.sin(nodeA.pulse * 0.8) * 1.5,
              0,
              Math.PI * 2
            );
            bgCtx.strokeStyle = `rgba(${nodeA.rgb}, 0.25)`;
            bgCtx.lineWidth = 0.8;
            bgCtx.stroke();
          }
        }

        // Update & draw traveling synaptic pulses
        for (let p = pulsePackets.length - 1; p >= 0; p--) {
          const pkt = pulsePackets[p];
          const a = nodes[pkt.fromIdx];
          const b = nodes[pkt.toIdx];
          if (!a || !b) {
            pulsePackets.splice(p, 1);
            continue;
          }
          pkt.progress += pkt.speed;
          if (pkt.progress >= 1) {
            pulsePackets.splice(p, 1);
            continue;
          }
          const px = a.x + (b.x - a.x) * pkt.progress;
          const py = a.y + (b.y - a.y) * pkt.progress;
          bgCtx.beginPath();
          bgCtx.arc(px, py, 2.3, 0, Math.PI * 2);
          bgCtx.fillStyle = `rgba(${pkt.rgb}, 0.95)`;
          bgCtx.shadowColor = `rgba(${pkt.rgb}, 1)`;
          bgCtx.shadowBlur = 12;
          bgCtx.fill();
          bgCtx.shadowBlur = 0;
        }
      }

      // C. Interactive Mouse Spotlight, Trail & Click Ripples (FX Layer)
      if (config.mouseEnabled) {
        if (mouse.active) {
          const spotRadius = contained ? 140 : 240;
          const spotGrad = fxCtx.createRadialGradient(
            mouse.x,
            mouse.y,
            0,
            mouse.x,
            mouse.y,
            spotRadius
          );
          spotGrad.addColorStop(0, `rgba(${palette.primaryRgb}, 0.16)`);
          spotGrad.addColorStop(0.45, `rgba(${palette.accentRgb}, 0.08)`);
          spotGrad.addColorStop(1, "rgba(0,0,0,0)");
          fxCtx.fillStyle = spotGrad;
          fxCtx.beginPath();
          fxCtx.arc(mouse.x, mouse.y, spotRadius, 0, Math.PI * 2);
          fxCtx.fill();

          // Crisp holographic target reticle ring around cursor
          fxCtx.beginPath();
          fxCtx.arc(mouse.x, mouse.y, 12 + Math.sin(frameTick * 0.08) * 2, 0, Math.PI * 2);
          fxCtx.strokeStyle = `rgba(${palette.primaryRgb}, 0.35)`;
          fxCtx.lineWidth = 1;
          fxCtx.stroke();
        }

        // Update & draw cursor trail sparks
        for (let t = trailParticles.length - 1; t >= 0; t--) {
          const pt = trailParticles[t];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life++;
          const remaining = 1 - pt.life / pt.maxLife;
          if (remaining <= 0) {
            trailParticles.splice(t, 1);
            continue;
          }
          fxCtx.beginPath();
          fxCtx.arc(pt.x, pt.y, pt.size * remaining, 0, Math.PI * 2);
          fxCtx.fillStyle = `rgba(${pt.rgb}, ${remaining * 0.75})`;
          fxCtx.shadowColor = `rgba(${pt.rgb}, 0.9)`;
          fxCtx.shadowBlur = 8;
          fxCtx.fill();
          fxCtx.shadowBlur = 0;
        }

        // Update & draw click shockwave ripples
        for (let r = ripples.length - 1; r >= 0; r--) {
          const rp = ripples[r];
          rp.radius += (rp.maxRadius - rp.radius) * 0.1 + 1.4;
          rp.alpha *= 0.93;
          if (rp.alpha <= 0.03 || rp.radius >= rp.maxRadius) {
            ripples.splice(r, 1);
            continue;
          }
          fxCtx.beginPath();
          fxCtx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
          fxCtx.strokeStyle = `rgba(${rp.rgb}, ${rp.alpha})`;
          fxCtx.lineWidth = 1.6;
          fxCtx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      targetEl.removeEventListener("mousemove", onMouseMove as EventListener);
      targetEl.removeEventListener("mousedown", onMouseDown as EventListener);
      targetEl.removeEventListener("touchmove", onTouchMove as EventListener);
      if (contained && containerRef.current) {
        containerRef.current.removeEventListener("mouseleave", onMouseLeave);
      } else {
        window.removeEventListener("blur", onMouseLeave);
      }
      cancelAnimationFrame(animationFrameId);
    };
  }, [
    config.enabled,
    config.mouseEnabled,
    config.neuralNetEnabled,
    config.matrixStreamsEnabled,
    config.intensity,
    config.theme,
    contained,
  ]);

  const palette =
    FRONT_EFFECT_THEME_PALETTES[config.theme] ||
    FRONT_EFFECT_THEME_PALETTES.aurora_ai;

  return (
    <div
      ref={containerRef}
      className={
        contained
          ? "relative w-full h-full overflow-hidden rounded-2xl bg-[#040714]"
          : "pointer-events-none"
      }
    >
      {/* Background Base + Ambient Aurora Orbs + Neural Constellation */}
      <div
        className={
          contained
            ? "absolute inset-0 overflow-hidden"
            : "fixed inset-0 pointer-events-none z-0 overflow-hidden"
        }
      >
        <div className="absolute inset-0 bg-[#040714]" />

        {config.enabled && (
          <>
            <div
              className="absolute top-[-12%] left-[15%] w-[680px] h-[680px] rounded-full blur-[140px] animate-pulse"
              style={{ backgroundColor: palette.orb1, animationDuration: "6s" }}
            />
            <div
              className="absolute top-[35%] right-[-8%] w-[580px] h-[580px] rounded-full blur-[130px] animate-pulse"
              style={{ backgroundColor: palette.orb2, animationDuration: "8s" }}
            />
            <div
              className="absolute bottom-[-12%] left-[8%] w-[620px] h-[620px] rounded-full blur-[145px]"
              style={{ backgroundColor: palette.orb3 }}
            />

            <div className="absolute inset-0 bg-grid-pattern opacity-25" />

            <canvas
              ref={bgCanvasRef}
              className="absolute inset-0 w-full h-full opacity-95"
              style={{ width: "100%", height: "100%" }}
            />

            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#040714]/25 to-[#040714]/85" />
          </>
        )}
      </div>

      {/* Interactive Mouse Spotlight & Synaptic FX Overlay */}
      {config.enabled && config.mouseEnabled && (
        <canvas
          ref={fxCanvasRef}
          className={
            contained
              ? "absolute inset-0 w-full h-full pointer-events-none z-10 mix-blend-screen"
              : "fixed inset-0 w-full h-full pointer-events-none z-[15] mix-blend-screen"
          }
          style={{ width: "100%", height: "100%" }}
        />
      )}
    </div>
  );
}

export function AiBackground() {
  const pathname = usePathname();
  const [config, setConfig] = useState<FrontEffectConfig>(
    DEFAULT_FRONT_EFFECT_CONFIG
  );

  useEffect(() => {
    // Load cached preference immediately to prevent flicker
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as Partial<FrontEffectConfig>;
        setConfig((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore invalid cache
    }

    // Fetch live DB configuration
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          const parsed = parseFrontEffectFromSettings(data.settings);
          setConfig(parsed);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {});

    // Instant live updates when changed in Admin -> Settings -> Front Effect
    const handleLiveUpdate = (e: Event) => {
      const detail = (e as CustomEvent<FrontEffectConfig>).detail;
      if (detail) {
        setConfig(detail);
      }
    };
    window.addEventListener("xws-front-effect-updated", handleLiveUpdate);
    return () => {
      window.removeEventListener("xws-front-effect-updated", handleLiveUpdate);
    };
  }, []);

  // Keep Admin dashboard clean white background without public canvas overlay
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return <AiInteractiveCanvas config={config} />;
}
