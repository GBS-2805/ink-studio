import React from "react";
import { createRoot } from "react-dom/client";
import "./bencho/tokens-scope.css";
import { ActionNode } from "./bencho/blocks/action-node/ActionNode";
import "./bencho/blocks/action-node/ActionNode.css";
import { AsciiWake } from "./bencho/blocks/ascii-wake/AsciiWake";
import "./bencho/blocks/ascii-wake/AsciiWake.css";
import { Aspect } from "./bencho/blocks/aspect/Aspect";
import "./bencho/blocks/aspect/Aspect.css";
import { Swap } from "./bencho/blocks/asset-swap/Swap";
import "./bencho/blocks/asset-swap/Swap.css";
import { CardSwap } from "./bencho/blocks/card-swap/CardSwap";
import "./bencho/blocks/card-swap/CardSwap.css";
import { Carousel } from "./bencho/blocks/carousel/Carousel";
import "./bencho/blocks/carousel/Carousel.css";
import { Checklist } from "./bencho/blocks/checklist/Checklist";
import "./bencho/blocks/checklist/Checklist.css";
import { ContextMeter } from "./bencho/blocks/context-meter/ContextMeter";
import "./bencho/blocks/context-meter/ContextMeter.css";
import { GlassDock } from "./bencho/blocks/dock/GlassDock";
import "./bencho/blocks/dock/GlassDock.css";
import { Ball } from "./bencho/blocks/drag-ball/Ball";
import "./bencho/blocks/drag-ball/Ball.css";
import { Reactions } from "./bencho/blocks/emoji-reactions/Reactions";
import "./bencho/blocks/emoji-reactions/Reactions.css";
import { Watcher } from "./bencho/blocks/eye-tracker/Watcher";
import "./bencho/blocks/eye-tracker/Watcher.css";
import { FoldingBill } from "./bencho/blocks/folding-bill/FoldingBill";
import "./bencho/blocks/folding-bill/FoldingBill.css";
import { Generate } from "./bencho/blocks/generate/Generate";
import "./bencho/blocks/generate/Generate.css";
import { LiquidGlass } from "./bencho/blocks/glass-bubble/LiquidGlass";
import "./bencho/blocks/glass-bubble/LiquidGlass.css";
import { HeatWord } from "./bencho/blocks/heat-word/HeatWord";
import "./bencho/blocks/heat-word/HeatWord.css";
import { Huddle } from "./bencho/blocks/huddle/Huddle";
import "./bencho/blocks/huddle/Huddle.css";
import { Accordion } from "./bencho/blocks/image-accordion/Accordion";
import "./bencho/blocks/image-accordion/Accordion.css";
import { Compare } from "./bencho/blocks/image-compare/Compare";
import "./bencho/blocks/image-compare/Compare.css";
import { LabelInput } from "./bencho/blocks/label-input/LabelInput";
import "./bencho/blocks/label-input/LabelInput.css";
import { Like } from "./bencho/blocks/like/Like";
import "./bencho/blocks/like/Like.css";
import { Create } from "./bencho/blocks/liq-create/Create";
import "./bencho/blocks/liq-create/Create.css";
import { Toggle } from "./bencho/blocks/liq-toggle/Toggle";
import "./bencho/blocks/liq-toggle/Toggle.css";
import { MagneticSelect } from "./bencho/blocks/magnet-select/MagneticSelect";
import "./bencho/blocks/magnet-select/MagneticSelect.css";
import { Otp } from "./bencho/blocks/one-time-code/Otp";
import "./bencho/blocks/one-time-code/Otp.css";
import { Palette } from "./bencho/blocks/palette/Palette";
import "./bencho/blocks/palette/Palette.css";
import { Particles } from "./bencho/blocks/particles/Particles";
import "./bencho/blocks/particles/Particles.css";
import { Picker } from "./bencho/blocks/picker/Picker";
import "./bencho/blocks/picker/Picker.css";
import { Balance } from "./bencho/blocks/pull/Balance";
import "./bencho/blocks/pull/Balance.css";
import { Counter } from "./bencho/blocks/rolling-counter/Counter";
import "./bencho/blocks/rolling-counter/Counter.css";
import { Seek } from "./bencho/blocks/seek/Seek";
import "./bencho/blocks/seek/Seek.css";
import { Signature } from "./bencho/blocks/signature/Signature";
import "./bencho/blocks/signature/Signature.css";
import { SlideConfirm } from "./bencho/blocks/slide-confirm/SlideConfirm";
import "./bencho/blocks/slide-confirm/SlideConfirm.css";
import { Slingshot } from "./bencho/blocks/slingshot/Slingshot";
import "./bencho/blocks/slingshot/Slingshot.css";
import { Sound } from "./bencho/blocks/sound/Sound";
import "./bencho/blocks/sound/Sound.css";
import { StackedBars } from "./bencho/blocks/stacked-bars/StackedBars";
import "./bencho/blocks/stacked-bars/StackedBars.css";
import { StepPlayer } from "./bencho/blocks/step-player/StepPlayer";
import "./bencho/blocks/step-player/StepPlayer.css";
import { Tilt } from "./bencho/blocks/tilt/Tilt";
import "./bencho/blocks/tilt/Tilt.css";
import { Scrub } from "./bencho/blocks/time-scrubber/Scrub";
import "./bencho/blocks/time-scrubber/Scrub.css";
import { ToastStack } from "./bencho/blocks/toast-stack/ToastStack";
import "./bencho/blocks/toast-stack/ToastStack.css";
import { Tower } from "./bencho/blocks/todo-tower/Tower";
import "./bencho/blocks/todo-tower/Tower.css";
import { VoiceNote } from "./bencho/blocks/voice-note/VoiceNote";
import "./bencho/blocks/voice-note/VoiceNote.css";
import { WakeSlider } from "./bencho/blocks/wake-slider/WakeSlider";
import "./bencho/blocks/wake-slider/WakeSlider.css";

const COMP: Record<string, React.ComponentType<any>> = {
  "action-node": ActionNode,
  "ascii-wake": AsciiWake,
  "aspect": Aspect,
  "asset-swap": Swap,
  "card-swap": CardSwap,
  "carousel": Carousel,
  "checklist": Checklist,
  "context-meter": ContextMeter,
  "dock": GlassDock,
  "drag-ball": Ball,
  "emoji-reactions": Reactions,
  "eye-tracker": Watcher,
  "folding-bill": FoldingBill,
  "generate": Generate,
  "glass-bubble": LiquidGlass,
  "heat-word": HeatWord,
  "huddle": Huddle,
  "image-accordion": Accordion,
  "image-compare": Compare,
  "label-input": LabelInput,
  "like": Like,
  "liq-create": Create,
  "liq-toggle": Toggle,
  "magnet-select": MagneticSelect,
  "one-time-code": Otp,
  "palette": Palette,
  "particles": Particles,
  "picker": Picker,
  "pull": Balance,
  "rolling-counter": Counter,
  "seek": Seek,
  "signature": Signature,
  "slide-confirm": SlideConfirm,
  "slingshot": Slingshot,
  "sound": Sound,
  "stacked-bars": StackedBars,
  "step-player": StepPlayer,
  "tilt": Tilt,
  "time-scrubber": Scrub,
  "toast-stack": ToastStack,
  "todo-tower": Tower,
  "voice-note": VoiceNote,
  "wake-slider": WakeSlider
};

function Harness() {
  const q = new URLSearchParams(window.location.search);
  const b = q.get("b") || "like";
  let props: any = {};
  try { props = q.get("p") ? JSON.parse(q.get("p")!) : {}; } catch { props = {}; }
  const C = COMP[b] || COMP.like;
  return (
    <div id="blk" data-block={b}>
      <C {...props} />
    </div>
  );
}

const el = document.getElementById("root")!;
createRoot(el).render(<Harness />);
requestAnimationFrame(() => requestAnimationFrame(() => {
  const blk = document.getElementById("blk")!;
  (window as any).__boxes = (sels: [string, string][]) => {
    const r = blk.getBoundingClientRect();
    const out: any[] = [];
    for (const [sel, name] of sels) {
      const els = Array.from(blk.querySelectorAll(sel));
      els.forEach((el, i) => {
        const b = el.getBoundingClientRect();
        if (b.width < 1 && b.height < 1) return;
        out.push({ name, i, x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height });
      });
    }
    return out;
  };

  (window as any).__boxesIdx = (list: [number, string][]) => {
    const r = blk.getBoundingClientRect();
    const all = blk.querySelectorAll('*');
    const out: any[] = [];
    for (const [idx, name] of list) {
      const el = all[idx];
      if (!el) continue;
      const b = el.getBoundingClientRect();
      out.push({ name, i: idx, x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height });
    }
    return out;
  };
  const r = blk.getBoundingClientRect();
  (window as any).__SIZE = { w: r.width, h: r.height };
  (window as any).__READY = "1";
}));
