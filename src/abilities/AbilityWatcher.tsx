import React, { useEffect, useRef } from "react";
import { useRoom } from "../context/RoomContext";
import { abilityOverlayBus } from "./internal";

/**
 * Watches `room.lastAbilityEvent` and turns it into the cinematic overlay for
 * every client exactly once. Score mutation for immediate abilities now happens
 * atomically in activateAbility, so this component is visual-only.
 */
export const AbilityWatcher: React.FC = () => {
  const { room } = useRoom();
  const knownRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!room?.lastAbilityEvent) return;
    const ev = room.lastAbilityEvent;
    if (knownRef.current.has(ev.id)) return;
    knownRef.current.add(ev.id);
    abilityOverlayBus.emit({
      id: ev.id,
      abilityId: ev.abilityId,
      playerId: ev.playerId,
      playerName: ev.playerName,
      animation: ev.abilityName,
    });
  }, [room?.lastAbilityEvent]);

  return null;
};