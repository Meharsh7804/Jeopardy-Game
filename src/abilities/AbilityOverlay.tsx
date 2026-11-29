import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useRoom } from "../context/RoomContext";
import { getAbilityForAvatar } from "./config";
import { getAvatarByIdOrSeed } from "../utils/avatarImages";

const TTL = 1500;

export const AbilityOverlay: React.FC = () => {
  const { room } = useRoom();
  const knownRef = useRef<Set<string>>(new Set());
  const [active, setActive] = useState<any>(null);

  useEffect(() => {
    const ev = room?.lastAbilityEvent;
    if (!ev || knownRef.current.has(ev.id)) return;
    knownRef.current.add(ev.id);
    const def = getAbilityForAvatar(ev.abilityId);
    const avatar = getAvatarByIdOrSeed(ev.abilityId);
    setActive({ ...ev, avatarSrc: avatar?.src, abilityName: def?.abilityName ?? ev.abilityName });
    const t = window.setTimeout(() => setActive(null), TTL);
    return () => window.clearTimeout(t);
  }, [room?.lastAbilityEvent]);

  if (!active) return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] pointer-events-none overflow-hidden">
      <AnimatePresence>
        <motion.div
          key={active.id}
          initial={{ x: "-120%", opacity: 0 }}
          animate={{ x: "0%", opacity: 1 }}
          exit={{ x: "120%", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-1/3 left-0 right-0 flex justify-center"
        >
          <div
            className="relative flex items-center gap-4 px-6 py-4 border-4 border-[#111111] bg-[#FFE600] shadow-[8px_8px_0_#111111] rotate-[-6deg]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(0,0,0,0.08) 0 2px, transparent 2px 6px)",
            }}
          >
            {active.avatarSrc && (
              <img
                src={active.avatarSrc}
                alt={active.playerName}
                className="w-16 h-16 border-4 border-[#111111] object-cover"
              />
            )}
            <div className="flex flex-col">
              <span className="font-mono text-[10px] font-black uppercase tracking-widest text-[#111111]">
                {active.playerName} ACTIVATED
              </span>
              <span className="font-['Archivo_Black'] text-2xl uppercase text-[#111111] leading-none">
                {active.abilityName}
              </span>
              <span className="mt-1 inline-block bg-[#111111] text-[#FFE600] px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest self-start">
                {active.summary || "ABILITY FIRED"}
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>,
    document.body,
  );
};