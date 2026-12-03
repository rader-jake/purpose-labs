"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface Vial {
  src: string;
  x: number;
  delay: number;
  duration: number;
  size: number;
  rotation: number;
}

const VIAL_IMAGES = [
  "/products/bpc-157-10mg.png",
  "/products/tb-500-10mg.png",
  "/products/mt-2.png",
  "/products/mots-c-10mg.png",
  "/products/selank-10mg.png",
  "/products/semax-10-mg-dispersal-kit.png",
];

export default function BouncingVials() {
  const [vials, setVials] = useState<Vial[]>([]);

  useEffect(() => {
    const generated: Vial[] = VIAL_IMAGES.map((src, i) => ({
      src,
      x: 8 + (i * 84) / (VIAL_IMAGES.length - 1),
      delay: i * 0.4,
      duration: 1.8 + (i % 3) * 0.3,
      size: 64 + (i % 3) * 16,
      rotation: -15 + i * 6,
    }));
    setVials(generated);
  }, []);

  return (
    <>
      <style>{`
        @keyframes vial-bounce {
          0%, 100% {
            transform: translateY(0px) rotate(var(--rot));
            filter: drop-shadow(0 8px 24px rgba(0,0,0,0.5));
          }
          50% {
            transform: translateY(-28px) rotate(var(--rot));
            filter: drop-shadow(0 32px 32px rgba(0,0,0,0.25));
          }
        }
        .vial-item {
          animation: vial-bounce var(--dur) ease-in-out infinite;
          animation-delay: var(--delay);
        }
      `}</style>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {vials.map((v, i) => (
          <div
            key={i}
            className="vial-item absolute bottom-6"
            style={{
              left: `${v.x}%`,
              transform: `rotate(${v.rotation}deg)`,
              ["--rot" as string]: `${v.rotation}deg`,
              ["--dur" as string]: `${v.duration}s`,
              ["--delay" as string]: `${v.delay}s`,
              opacity: 0.85,
            }}
          >
            <Image
              src={v.src}
              alt="vial"
              width={v.size}
              height={v.size * 2}
              style={{ objectFit: "contain" }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
