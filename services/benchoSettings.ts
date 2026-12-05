/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * BENCHO_SETTINGS: per-block settings schema, extracted from each bencho block's
 * real component signature (bencho.dev, MIT). Drives the inspector's per-block
 * settings so every block shows only its own knobs: never a generic panel.
 */
export interface BenchoPropSpec {
  name: string;
  label: string;
  kind: 'text' | 'number' | 'boolean' | 'color' | 'choice';
  min?: number;
  max?: number;
  options?: string[];
}
export interface BenchoBlockSpec {
  id: string;
  dir: string;
  name: string;
  cat: string;
  desc: string;
  icons: string[];
  colors: string[];
  props: BenchoPropSpec[];
}
export const BENCHO_SETTINGS: Record<string, BenchoBlockSpec> = {
  'action-node': { id: 'action-node', dir: 'action-node', name: 'Action node', cat: 'hover', desc: 'Automation step with folded controls', icons: ['Copy', 'GitCommitHorizontal', 'Link2', 'Plus', 'Settings2'], colors: ['#0E7490', '#10B981', '#12B5A0', '#16A34A', '#1D4ED8', '#1D8FA8', '#2443D6', '#26C39A'], props: [] },
  'ascii-wake': { id: 'ascii-wake', dir: 'ascii-wake', name: 'ASCII wake', cat: 'hover', desc: 'Ink-dot cube with a character wake', icons: [], colors: [], props: [] },
  'aspect': { id: 'aspect-ratio', dir: 'aspect', name: 'Aspect ratio', cat: 'select', desc: 'Crop switches, same area each time', icons: [], colors: [], props: [{ name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'asset-swap': { id: 'asset-swap', dir: 'asset-swap', name: 'Asset swap', cat: 'press', desc: 'Flip the arrow, tap a coin to swap', icons: ['ArrowDown', 'Check', 'X'], colors: ['#072723', '#1A1A1A', '#1B1F4D', '#97FCE4', '#B8C2FF', '#F4B728', '#F7931A'], props: [{ name: 'sym', label: 'Symbol', kind: 'text' }, { name: 'size', label: 'Size', kind: 'number', min: 16, max: 96 }] },
  'card-swap': { id: 'card-swap', dir: 'card-swap', name: 'Card swap', cat: 'swipe', desc: 'Fling the front card to the back', icons: [], colors: [], props: [] },
  'carousel': { id: 'carousel', dir: 'carousel', name: 'Carousel', cat: 'swipe', desc: 'Cards drift and lean, swipe round', icons: [], colors: [], props: [{ name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'checklist': { id: 'checklist', dir: 'checklist', name: 'Checklist', cat: 'press', desc: 'Tick draws in, words strike out', icons: [], colors: [], props: [{ name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'context-meter': { id: 'context-meter', dir: 'context-meter', name: 'Context meter', cat: 'hover', desc: 'Context window as a stacked bar', icons: [], colors: [], props: [] },
  'dock': { id: 'magnifying-dock', dir: 'dock', name: 'Magnifying dock', cat: 'hover', desc: 'Dock icons swell toward the cursor', icons: ['Bookmark', 'Folder', 'House', 'Search', 'User'], colors: [], props: [] },
  'drag-ball': { id: 'dragging-ball', dir: 'drag-ball', name: 'Dragging ball', cat: 'drag', desc: 'Swells under the pointer, squeezes', icons: [], colors: [], props: [] },
  'emoji-reactions': { id: 'emoji-reactions', dir: 'emoji-reactions', name: 'Emoji reactions', cat: 'hover', desc: 'Message becomes a pill of emoji', icons: ['SmilePlus'], colors: ['#12A150', '#2F6BFF', '#A855F7', '#E5484D', '#F5A524'], props: [{ name: 'set', label: 'Reaction set', kind: 'text' }, { name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'eye-tracker': { id: 'eye-tracker', dir: 'eye-tracker', name: 'Eye tracker', cat: 'hover', desc: 'Eyes follow your cursor around', icons: [], colors: ['#179C52', '#3B5BFF', '#E0307F'], props: [{ name: 'size', label: 'Size', kind: 'number', min: 16, max: 96 }, { name: 'shape', label: 'Shape', kind: 'text' }] },
  'folding-bill': { id: 'folding-bill', dir: 'folding-bill', name: 'Folding bill', cat: 'drag', desc: 'Grab, drag and fold a bill', icons: [], colors: [], props: [{ name: 'stiffness', label: 'Stiffness', kind: 'number', min: 0, max: 1 }, { name: 'settle', label: 'Settle', kind: 'number', min: 0, max: 1 }] },
  'generate': { id: 'generate', dir: 'generate', name: 'Generate', cat: 'press', desc: 'An image resolves under glass', icons: [], colors: [], props: [] },
  'glass-bubble': { id: 'glass-bubble', dir: 'glass-bubble', name: 'Glass bubble', cat: 'drag', desc: 'A glass ball bends the picture', icons: [], colors: [], props: [] },
  'heat-word': { id: 'heat-map', dir: 'heat-word', name: 'Heat map', cat: 'hover', desc: 'Dots melt into a heat map', icons: [], colors: [], props: [] },
  'huddle': { id: 'huddle', dir: 'huddle', name: 'Huddle', cat: 'press', desc: 'Join a voice room, your orb pops in', icons: [], colors: [], props: [] },
  'image-accordion': { id: 'image-accordion', dir: 'image-accordion', name: 'Image accordion', cat: 'hover', desc: 'Hover opens a photo, neighbours give', icons: [], colors: [], props: [] },
  'image-compare': { id: 'image-compare', dir: 'image-compare', name: 'Image compare', cat: 'drag', desc: 'Drag the line to compare pictures', icons: [], colors: [], props: [{ name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }, { name: 'w', label: 'Width', kind: 'number', min: 40, max: 800 }, { name: 'h', label: 'Height', kind: 'number', min: 40, max: 800 }] },
  'label-input': { id: 'label-input', dir: 'label-input', name: 'Label input', cat: 'type', desc: 'Label lifts into the top edge', icons: ['Eye', 'EyeOff'], colors: [], props: [{ name: 'field', label: 'Field label', kind: 'text' }] },
  'like': { id: 'like', dir: 'like', name: 'Like', cat: 'press', desc: 'Heart pops, count rolls up a digit', icons: ['Heart'], colors: ['#8CE8C3', '#91D2FA', '#9FC7FA', '#CC8EF5', '#E5484D', '#F48EA7', '#F5A524'], props: [{ name: 'start', label: 'Start count', kind: 'number', min: 0, max: 99999 }, { name: 'btn', label: 'Button color', kind: 'color' }, { name: 'btnOn', label: 'Button pressed', kind: 'color' }, { name: 'ink', label: 'Text ink', kind: 'color' }, { name: 'heart', label: 'Heart pressed', kind: 'color' }, { name: 'heartOff', label: 'Heart resting', kind: 'color' }, { name: 'heartSize', label: 'Heart size', kind: 'number', min: 12, max: 44 }, { name: 'glyph', label: 'Heart glyph swap', kind: 'text' }, { name: 'font', label: 'Number font', kind: 'text' }, { name: 'drum', label: 'Digit drum height', kind: 'number', min: 100, max: 220 }, { name: 'roll', label: 'Roll feel (ms)', kind: 'number', min: 80, max: 1500 }, { name: 'effect', label: 'Effect', kind: 'choice', options: ['Bloom', 'Firework'] }, { name: 'burst', label: 'Burst distance', kind: 'number', min: 0, max: 100 }, { name: 'confetti', label: 'Confetti colors', kind: 'text' }, { name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'liq-create': { id: 'create-menu', dir: 'liq-create', name: 'Create menu', cat: 'press', desc: 'Pill spreads into the menu it was', icons: ['FileText', 'Folder', 'Grid2x2', 'Plus', 'Table2'], colors: [], props: [{ name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'liq-toggle': { id: 'liquid-toggle', dir: 'liq-toggle', name: 'Liquid toggle', cat: 'press', desc: 'Droplet stretches as it slides', icons: [], colors: [], props: [{ name: 'stretch', label: 'Stretch', kind: 'number', min: 0, max: 100 }, { name: 'speed', label: 'Speed', kind: 'number', min: 0, max: 100 }, { name: 'trackOff', label: 'Track off', kind: 'color' }, { name: 'trackOn', label: 'Track on', kind: 'color' }, { name: 'knobOff', label: 'Knob off', kind: 'color' }, { name: 'knobOn', label: 'Knob on', kind: 'color' }] },
  'magnet-select': { id: 'magnetic-select', dir: 'magnet-select', name: 'Magnetic select', cat: 'select', desc: 'Option swells, others pushed aside', icons: [], colors: ['#0E7490', '#10B981', '#12B5A0', '#16A34A', '#1D4ED8', '#1D8FA8', '#2443D6', '#26C39A'], props: [] },
  'one-time-code': { id: 'one-time-code', dir: 'one-time-code', name: 'One-time code', cat: 'type', desc: 'Six boxes that are one field', icons: ['Check'], colors: [], props: [] },
  'palette': { id: 'palette', dir: 'palette', name: 'Palette', cat: 'press', desc: 'Press for a palette that goes together', icons: ['RefreshCw'], colors: [], props: [] },
  'particles': { id: 'particles', dir: 'particles', name: 'Particles', cat: 'hover', desc: 'Dots scatter, spring home', icons: [], colors: [], props: [] },
  'picker': { id: 'assignees', dir: 'picker', name: 'Assignees', cat: 'select', desc: 'Faces stack up in the pill', icons: ['Check', 'ChevronDown'], colors: ['#0E7490', '#10B981', '#12B5A0', '#16A34A', '#1D4ED8', '#1D8FA8', '#2443D6', '#26C39A'], props: [] },
  'pull': { id: 'pull-to-refresh', dir: 'pull', name: 'Pull to refresh', cat: 'drag', desc: 'Pull down, it stretches, refresh', icons: [], colors: [], props: [] },
  'rolling-counter': { id: 'rolling-counter', dir: 'rolling-counter', name: 'Rolling counter', cat: 'drag', desc: 'Digits roll like an odometer', icons: ['Minus', 'Plus'], colors: [], props: [{ name: 'start', label: 'Start value', kind: 'number', min: 0, max: 9999 }] },
  'seek': { id: 'search', dir: 'seek', name: 'Search', cat: 'press', desc: 'Icon opens into the field as one', icons: [], colors: [], props: [] },
  'signature': { id: 'signature-pad', dir: 'signature', name: 'Signature pad', cat: 'drag', desc: 'Ink thins with speed, Clear rewinds', icons: ['Check'], colors: [], props: [{ name: 'ink', label: 'Ink color', kind: 'color' }, { name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'slide-confirm': { id: 'slide-to-confirm', dir: 'slide-confirm', name: 'Slide to confirm', cat: 'drag', desc: 'Past the mark it finishes itself', icons: ['ArrowRight', 'Check'], colors: [], props: [] },
  'slingshot': { id: 'slingshot', dir: 'slingshot', name: 'Slingshot', cat: 'drag', desc: 'Pull, release, it flies home', icons: ['ArrowUp'], colors: [], props: [{ name: 'power', label: 'Power', kind: 'number', min: 0, max: 200 }, { name: 'bounce', label: 'Bounce', kind: 'number', min: 0, max: 100 }, { name: 'pull', label: 'Pull reach', kind: 'number', min: 40, max: 220 }, { name: 'size', label: 'Ball size', kind: 'number', min: 50, max: 150 }] },
  'sound': { id: 'now-playing', dir: 'sound', name: 'Now playing', cat: 'press', desc: 'Bar opens into a full player', icons: ['Heart', 'SkipBack', 'SkipForward'], colors: [], props: [{ name: 'playing', label: 'Playing', kind: 'boolean' }, { name: 'size', label: 'Size', kind: 'number', min: 16, max: 96 }, { name: 'still', label: 'Still', kind: 'boolean' }] },
  'stacked-bars': { id: 'stacked-bars', dir: 'stacked-bars', name: 'Stacked bars', cat: 'hover', desc: 'A month of visits, one day ringed', icons: [], colors: [], props: [{ name: 'colour', label: 'Colour mode', kind: 'choice', options: ['Mono', 'Colour'] }, { name: 'bars', label: 'Bars', kind: 'number', min: 1, max: 12 }, { name: 'gap', label: 'Gap', kind: 'number', min: 0, max: 40 }] },
  'step-player': { id: 'step-player', dir: 'step-player', name: 'Step player', cat: 'press', desc: 'Steps fill as bars, ease to the next', icons: [], colors: [], props: [] },
  'tilt': { id: 'tilt-card', dir: 'tilt', name: 'Tilt card', cat: 'hover', desc: 'Photo card sinks under the pointer', icons: [], colors: [], props: [{ name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'time-scrubber': { id: 'time-scrubber', dir: 'time-scrubber', name: 'Time scrubber', cat: 'slide', desc: 'Drag the ruler, fling coasts to step', icons: [], colors: [], props: [{ name: 'format', label: 'Time format', kind: 'text' }, { name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }, { name: 'start', label: 'Start value', kind: 'number', min: 0, max: 9999 }] },
  'toast-stack': { id: 'toast-stack', dir: 'toast-stack', name: 'Toast stack', cat: 'hover', desc: 'Toasts peek, spring apart on hover', icons: ['CircleCheck', 'CircleX', 'Info', 'TriangleAlert', 'X', 'type LucideIcon'], colors: [], props: [{ name: 'peek', label: 'Peek rows', kind: 'number', min: 1, max: 5 }, { name: 'gap', label: 'Gap', kind: 'number', min: 0, max: 40 }, { name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'todo-tower': { id: 'todo-tower', dir: 'todo-tower', name: 'Todo tower', cat: 'press', desc: 'To-dos stacked like bricks', icons: ['Check'], colors: [], props: [{ name: 'gravity', label: 'Gravity', kind: 'number', min: 0, max: 2 }, { name: 'slip', label: 'Slip', kind: 'number', min: 0, max: 1 }, { name: 'count', label: 'Count', kind: 'number', min: 1, max: 12 }] },
  'voice-note': { id: 'voice-note', dir: 'voice-note', name: 'Voice note', cat: 'press', desc: 'Hold to record, slide left to bin', icons: ['X'], colors: [], props: [{ name: 'corner', label: 'Corner radius', kind: 'number', min: 0, max: 48 }] },
  'wake-slider': { id: 'wake-slider', dir: 'wake-slider', name: 'Wake slider', cat: 'slide', desc: 'Bars spring up in a wake', icons: [], colors: [], props: [{ name: 'bars', label: 'Bars', kind: 'number', min: 12, max: 64 }, { name: 'wake', label: 'Wake height', kind: 'number', min: 0, max: 100 }, { name: 'max', label: 'Range top', kind: 'number', min: 10, max: 1000 }, { name: 'settle', label: 'Settle speed', kind: 'number', min: 0, max: 100 }, { name: 'litColor', label: 'Lit color', kind: 'color' }, { name: 'fx', label: 'Bar effect', kind: 'choice', options: ['Ink', 'Thermal'] }] },
};
