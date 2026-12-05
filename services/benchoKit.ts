/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Bencho block kit catalogue (bencho.dev, github.com/cabralorenzo/bencho).
 * 43 free MIT blocks organised by interaction type, plus 30 synthesised sounds.
 * Names, categories and one-line descriptions follow the upstream README.
 */
import type { DesignTokens, SceneNode } from '../types';
import { uid } from './vectorMath';
import { BENCHO_DIRS, BENCHO_TEXT } from './benchoRegistry';

export type BenchoCat = 'all' | 'press' | 'hover' | 'drag' | 'swipe' | 'slide' | 'type' | 'select' | 'sounds' | 'run' | 'text' | 'bg';

export type BenchoKind =
  | 'like' | 'drop' | 'wake' | 'heat' | 'sling' | 'counter' | 'check' | 'tower'
  | 'stack' | 'wave' | 'glass' | 'steps' | 'palette' | 'field' | 'code' | 'pill'
  | 'dock' | 'menu' | 'coins' | 'toast' | 'eyes' | 'particles' | 'accordion'
  | 'node' | 'bars' | 'scrub' | 'bill' | 'compare' | 'sign' | 'pull' | 'ball'
  | 'select' | 'ratio' | 'rb';

export interface BenchoBlock {
  id: string;
  name: string;
  cat: Exclude<BenchoCat, 'all' | 'sounds'>;
  desc: string;
  kind: BenchoKind;
  accent?: string;
  source?: 'bencho' | 'reactbits';
  screens?: KitScreen[];
}

export const BENCHO_CATS: [BenchoCat, string][] = [
  ['all', 'All 43'],
  ['press', 'Press 13'],
  ['hover', 'Hover 12'],
  ['drag', 'Drag 9'],
  ['swipe', 'Swipe 2'],
  ['slide', 'Slide 2'],
  ['type', 'Type 2'],
  ['select', 'Select 3'],
  ['sounds', 'Sounds 30'],
];

export const BENCHO_BLOCKS: BenchoBlock[] = [
  // PRESS 13
  { id: 'huddle', name: 'Huddle', cat: 'press', kind: 'wave', desc: 'Join a voice room, your orb pops in' },
  { id: 'asset-swap', name: 'Asset swap', cat: 'press', kind: 'coins', desc: 'Flip the arrow, tap a coin to swap' },
  { id: 'like', name: 'Like', cat: 'press', kind: 'like', desc: 'Heart pops, count rolls up a digit' },
  { id: 'voice-note', name: 'Voice note', cat: 'press', kind: 'wave', desc: 'Hold to record, slide left to bin' },
  { id: 'generate', name: 'Generate', cat: 'press', kind: 'glass', desc: 'An image resolves under glass' },
  { id: 'step-player', name: 'Step player', cat: 'press', kind: 'steps', desc: 'Steps fill as bars, ease to the next' },
  { id: 'todo-tower', name: 'Todo tower', cat: 'press', kind: 'tower', desc: 'To-dos stacked like bricks' },
  { id: 'checklist', name: 'Checklist', cat: 'press', kind: 'check', desc: 'Tick draws in, words strike out' },
  { id: 'palette', name: 'Palette', cat: 'press', kind: 'palette', desc: 'Press for a palette that goes together' },
  { id: 'liquid-toggle', name: 'Liquid toggle', cat: 'press', kind: 'drop', desc: 'Droplet stretches as it slides' },
  { id: 'now-playing', name: 'Now playing', cat: 'press', kind: 'steps', desc: 'Bar opens into a full player' },
  { id: 'search', name: 'Search', cat: 'press', kind: 'field', desc: 'Icon opens into the field as one' },
  { id: 'create-menu', name: 'Create menu', cat: 'press', kind: 'menu', desc: 'Pill spreads into the menu it was' },
  // SWIPE 2
  { id: 'card-swap', name: 'Card swap', cat: 'swipe', kind: 'stack', desc: 'Fling the front card to the back' },
  { id: 'carousel', name: 'Carousel', cat: 'swipe', kind: 'stack', accent: 'lean', desc: 'Cards drift and lean, swipe round' },
  // HOVER 12
  { id: 'stacked-bars', name: 'Stacked bars', cat: 'hover', kind: 'bars', desc: 'A month of visits, one day ringed' },
  { id: 'ascii-wake', name: 'ASCII wake', cat: 'hover', kind: 'heat', accent: 'ink', desc: 'Ink-dot cube with a character wake' },
  { id: 'context-meter', name: 'Context meter', cat: 'hover', kind: 'steps', desc: 'Context window as a stacked bar' },
  { id: 'toast-stack', name: 'Toast stack', cat: 'hover', kind: 'toast', desc: 'Toasts peek, spring apart on hover' },
  { id: 'emoji-reactions', name: 'Emoji reactions', cat: 'hover', kind: 'pill', desc: 'Message becomes a pill of emoji' },
  { id: 'heat-map', name: 'Heat map', cat: 'hover', kind: 'heat', desc: 'Dots melt into a heat map' },
  { id: 'eye-tracker', name: 'Eye tracker', cat: 'hover', kind: 'eyes', desc: 'Eyes follow your cursor around' },
  { id: 'particles', name: 'Particles', cat: 'hover', kind: 'particles', desc: 'Dots scatter, spring home' },
  { id: 'image-accordion', name: 'Image accordion', cat: 'hover', kind: 'accordion', desc: 'Hover opens a photo, neighbours give' },
  { id: 'action-node', name: 'Action node', cat: 'hover', kind: 'node', desc: 'Automation step with folded controls' },
  { id: 'magnifying-dock', name: 'Magnifying dock', cat: 'hover', kind: 'dock', desc: 'Dock icons swell toward the cursor' },
  { id: 'tilt-card', name: 'Tilt card', cat: 'hover', kind: 'glass', accent: 'tilt', desc: 'Photo card sinks under the pointer' },
  // SLIDE 2
  { id: 'wake-slider', name: 'Wake slider', cat: 'slide', kind: 'wake', desc: 'Bars spring up in a wake' },
  { id: 'time-scrubber', name: 'Time scrubber', cat: 'slide', kind: 'scrub', desc: 'Drag the ruler, fling coasts to step' },
  // DRAG 9
  { id: 'slingshot', name: 'Slingshot', cat: 'drag', kind: 'sling', desc: 'Pull, release, it flies home' },
  { id: 'rolling-counter', name: 'Rolling counter', cat: 'drag', kind: 'counter', desc: 'Digits roll like an odometer' },
  { id: 'folding-bill', name: 'Folding bill', cat: 'drag', kind: 'bill', desc: 'Grab, drag and fold a bill' },
  { id: 'image-compare', name: 'Image compare', cat: 'drag', kind: 'compare', desc: 'Drag the line to compare pictures' },
  { id: 'signature-pad', name: 'Signature pad', cat: 'drag', kind: 'sign', desc: 'Ink thins with speed, Clear rewinds' },
  { id: 'glass-bubble', name: 'Glass bubble', cat: 'drag', kind: 'glass', desc: 'A glass ball bends the picture' },
  { id: 'slide-to-confirm', name: 'Slide to confirm', cat: 'drag', kind: 'scrub', accent: 'confirm', desc: 'Past the mark it finishes itself' },
  { id: 'pull-to-refresh', name: 'Pull to refresh', cat: 'drag', kind: 'pull', desc: 'Pull down, it stretches, refresh' },
  { id: 'dragging-ball', name: 'Dragging ball', cat: 'drag', kind: 'ball', desc: 'Swells under the pointer, squeezes' },
  // TYPE 2
  { id: 'label-input', name: 'Label input', cat: 'type', kind: 'field', desc: 'Label lifts into the top edge' },
  { id: 'one-time-code', name: 'One-time code', cat: 'type', kind: 'code', desc: 'Six boxes that are one field' },
  // SELECT 3
  { id: 'magnetic-select', name: 'Magnetic select', cat: 'select', kind: 'select', desc: 'Option swells, others pushed aside' },
  { id: 'assignees', name: 'Assignees', cat: 'select', kind: 'pill', accent: 'faces', desc: 'Faces stack up in the pill' },
  { id: 'aspect-ratio', name: 'Aspect ratio', cat: 'select', kind: 'ratio', desc: 'Crop switches, same area each time' },
  // REACTBITS first wave (reactbits.dev, MIT + Commons Clause)
  { id: 'rb-split-text', name: 'Split text', cat: 'text', kind: 'rb', desc: 'Letters rise in one after another', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-blur-text', name: 'Blur text', cat: 'text', kind: 'rb', desc: 'Arrives out of focus, sharpens in', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-shiny-text', name: 'Shiny text', cat: 'text', kind: 'rb', desc: 'A sheen sweeps across the letters', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-gradient-text', name: 'Gradient text', cat: 'text', kind: 'rb', desc: 'Colour drifts through the type', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-scramble-text', name: 'Scramble text', cat: 'text', kind: 'rb', desc: 'Glyphs shuffle, resolve left to right', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-rotating-text', name: 'Rotating text', cat: 'text', kind: 'rb', desc: 'Words swap in on a drum', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-circular-text', name: 'Circular text', cat: 'text', kind: 'rb', desc: 'A phrase rides a ring forever', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-true-focus', name: 'True focus', cat: 'text', kind: 'rb', desc: 'The frame hops word to word', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-aurora', name: 'Aurora', cat: 'bg', kind: 'rb', desc: 'Blurred colour fields drift behind dark', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-squares', name: 'Squares', cat: 'bg', kind: 'rb', desc: 'Grid cells pulse in a travelling wave', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-dot-grid', name: 'Dot grid', cat: 'bg', kind: 'rb', desc: 'Dots swell around your pointer', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-waves', name: 'Waves', cat: 'bg', kind: 'rb', desc: 'Layered sine lines drift and cross', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-beams', name: 'Beams', cat: 'bg', kind: 'rb', desc: 'Light beams sweep across the dark', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-lightning', name: 'Lightning', cat: 'bg', kind: 'rb', desc: 'Bolts strike at random and fade', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-decrypted-text', name: 'Decrypted text', cat: 'run', kind: 'rb', desc: 'Resolves out of noise, tap to redo', source: 'reactbits', screens: ['touch', 'self'] },
  { id: 'rb-animated-list', name: 'Animated list', cat: 'run', kind: 'rb', desc: 'Notices slide in, older ease out', source: 'reactbits', screens: ['touch', 'self'] },

];

const isDarkSurface = (hex: string): boolean => {
  try {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  } catch {
    return false;
  }
};

/** A bencho block lands on the board as its REAL interactive component (see BenchoLayer). */
export function buildBenchoNodes(_tokens: DesignTokens, c: { x: number; y: number }, block: BenchoBlock): SceneNode[] {
  return [
    {
      id: uid('ben'),
      name: block.name,
      type: 'card',
      kitId: 'bencho-block',
      cardTitle: BENCHO_TEXT[block.id],
      benchoBlock: BENCHO_DIRS[block.id] || block.id,
      x: Math.round(c.x - 120),
      y: Math.round(c.y - 65),
      width: 240,
      height: 130,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      fill: 'transparent',
      stroke: 'transparent',
      strokeWidth: 0,
      opacity: 1,
      blendMode: 'normal',
      visible: true,
      locked: false,
      effects: [],
      keyframes: {},
      staggerMs: 0,
    } as unknown as SceneNode,
  ];
}


/* Purpose shelves + screen filters: how the kit picker organises the 43.
   Purpose answers "what is it for"; screen answers "does it work on a
   foldable with no hover". Interaction type stays on each card. */
export type KitPurpose = 'sections' | 'textfx' | 'backgrounds' | 'inputs' | 'feedback' | 'navigation' | 'ambient';
export type KitScreen = 'touch' | 'hover' | 'self';

export const KIT_PURPOSES: [KitPurpose, string][] = [
  ['sections', 'Sections'],
  ['textfx', 'Text effects'],
  ['backgrounds', 'Backgrounds'],
  ['inputs', 'Inputs'],
  ['feedback', 'Feedback'],
  ['navigation', 'Navigation'],
  ['ambient', 'Ambient'],
];

const PURPOSE_OF: Record<string, KitPurpose> = {
  'label-input': 'inputs', 'one-time-code': 'inputs', 'search': 'inputs',
  'signature-pad': 'inputs', 'wake-slider': 'inputs', 'time-scrubber': 'inputs',
  'assignees': 'inputs', 'magnetic-select': 'inputs', 'aspect-ratio': 'inputs',
  'voice-note': 'inputs', 'todo-tower': 'inputs', 'checklist': 'inputs',
  'create-menu': 'inputs', 'slingshot': 'inputs', 'slide-to-confirm': 'inputs',
  'pull-to-refresh': 'inputs', 'dragging-ball': 'inputs', 'generate': 'inputs',
  'liquid-toggle': 'inputs',
  'like': 'feedback', 'emoji-reactions': 'feedback', 'toast-stack': 'feedback',
  'rolling-counter': 'feedback', 'palette': 'feedback', 'asset-swap': 'feedback',
  'image-compare': 'feedback', 'folding-bill': 'feedback', 'glass-bubble': 'feedback',
  'card-swap': 'navigation', 'carousel': 'navigation', 'image-accordion': 'navigation',
  'magnifying-dock': 'navigation', 'action-node': 'navigation', 'step-player': 'navigation',
  'now-playing': 'navigation', 'huddle': 'navigation',
  'particles': 'ambient', 'ascii-wake': 'ambient', 'eye-tracker': 'ambient',
  'heat-map': 'ambient', 'tilt-card': 'ambient', 'stacked-bars': 'ambient',
  'context-meter': 'ambient',
  'rb-split-text': 'textfx', 'rb-blur-text': 'textfx', 'rb-shiny-text': 'textfx', 'rb-gradient-text': 'textfx', 'rb-scramble-text': 'textfx', 'rb-rotating-text': 'textfx', 'rb-circular-text': 'textfx', 'rb-true-focus': 'textfx',
  'rb-aurora': 'backgrounds', 'rb-squares': 'backgrounds', 'rb-dot-grid': 'backgrounds', 'rb-waves': 'backgrounds', 'rb-beams': 'backgrounds', 'rb-lightning': 'backgrounds',
  'rb-decrypted-text': 'feedback', 'rb-animated-list': 'feedback',

};

const SELF_RUNNING = new Set(['particles', 'ascii-wake', 'carousel', 'now-playing']);

export const kitPurposeOf = (id: string): KitPurpose => PURPOSE_OF[id] ?? 'ambient';

export const kitScreensOf = (b: BenchoBlock): KitScreen[] =>
  b.screens ??
  (b.cat === 'hover'
    ? (SELF_RUNNING.has(b.id) ? ['hover', 'self'] : ['hover'])
    : (SELF_RUNNING.has(b.id) ? ['touch', 'self'] : ['touch']));
