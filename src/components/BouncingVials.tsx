"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface Vial {
  src: string;
  x: number;
  delay: number;
  duration: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

const VIALS = [
  { src: "/products/bpc-157-10mg.png",    w: 80,  h: 80  },
  { src: "/products/tb-500-10mg.png",     w: 80,  h: 80  },
  { src: "/products/mt-2.png",            w: 80,  h: 80  },
  { src: "/products/semax-10mg.png",      w: 80,  h: 80  },
  { src: "/products/selank-10mg.png",     w: 80,  h: 80  },
  { src: "/products/mots-c-10mg.png",     w: 80,  h: 80  },
  { src: "/products/ghk-cu-50mg.png",     w: 80,  h: 80  },
  { src: "/products/pl-rt.png",           w: 56,  h: 112 },
  { src: "/products/pl-tesa.png",         w: 56,  h: 112 },
  { src: "/products/pl-tz.png",           w: 56,  h: 112 },
];

export default function BouncingVials() {
  const [vials, setVials] = useState<Vial[]>([]);

  useEffect(() => {
    const count = VIALS.length;
    const generated: Vial[] = VIALS.map((v, i) => ({
      src: v.src,
      x: 2 + (i * 96) / (count - 1),
      delay: i * 0.28,
      duration: 2.0 + (i % 4) * 0.25,
      width: v.w,
      height: v.h,
      rotation: -18 + i * 4,
      zIndex: i % 2 === 0 ? 2 : 1,
    }));
    setVials(generated);
  }, []);

  return (
    <>
      <style>{`
        @keyframes vial-bounce {
          0%, 100% {
            transform: translateY(0px) rotate(var(--rot));
            filter: drop-shadow(0 12px 28px rgba(0,0,0,0.55));
          }
          50% {
            transform: translateY(-32px) rotate(var(--rot));
            filter: drop-shadow(0 40px 20px rgba(0,0,0,0.2));
          }
        }
        @keyframes shadow-pulse {
          0%, 100% { transform: scaleX(1); opacity: 0.4; }
          50%       { transform: scaleX(0.6); opacity: 0.15; }
        }
        .vial-wrap {
          position: absolute;
          bottom: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0;
        }
        .vial-img {
          animation: vial-bounce var(--dur) cubic-bezier(0.45,0,0.55,1) infinite;
          animation-delay: var(--delay);
        }
        .vial-shadow {
          width: 36px;
          height: 8px;
          border-radius: 50%;
          background: rgba(0,0,0,0.5);
          filter: blur(4px);
          margin-top: -4px;
          animation: shadow-pulse var(--dur) cubic-bezier(0.45,0,0.55,1) infinite;
          animation-delay: var(--delay);
        }
      `}</style>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {vials.map((v, i) => (
          <div
            key={i}
            className="vial-wrap"
            style={{
              left: `${v.x}%`,
              zIndex: v.zIndex,
            }}
          >
            <div
              className="vial-img"
              style={{
                ["--rot" as string]: `${v.rotation}deg`,
                ["--dur" as string]: `${v.duration}s`,
                ["--delay" as string]: `${v.delay}s`,
              }}
            >
              <Image
                src={v.src}
                alt="product vial"
                width={v.width}
                height={v.height}
                style={{ objectFit: "contain", display: "block" }}
              />
            </div>
            <div
              className="vial-shadow"
              style={{
                ["--dur" as string]: `${v.duration}s`,
                ["--delay" as string]: `${v.delay}s`,
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
