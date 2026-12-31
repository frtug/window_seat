"use client";

import { Button } from "@astryxdesign/core/Button";
import { setMuted, useMuted } from "@/lib/sound";

export function SoundButton() {
  const muted = useMuted();
  return <Button variant="secondary" label={muted ? "Sound off" : "Sound on"} aria-pressed={!muted} onClick={() => setMuted(!muted)} />;
}
