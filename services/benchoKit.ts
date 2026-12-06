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
import { buildCardNodes } from './kitsCatalogue';
import { BENCHO_DIRS, BENCHO_TEXT } from './benchoRegistry';

export type BenchoCat = 'all' | 'press' | 'hover' | 'drag' | 'swipe' | 'slide' | 'type' | 'select' | 'sounds' | 'run' | 'text' | 'bg';

export type BenchoKind =
  | 'like' | 'drop' | 'wake' | 'heat' | 'sling' | 'counter' | 'check' | 'tower'
  | 'stack' | 'wave' | 'glass' | 'steps' | 'palette' | 'field' | 'code' | 'pill'
  | 'dock' | 'menu' | 'coins' | 'toast' | 'eyes' | 'particles' | 'accordion'
  | 'node' | 'bars' | 'scrub' | 'bill' | 'compare' | 'sign' | 'pull' | 'ball'
  | 'select' | 'ratio' | 'rb' | 'bs';

export interface BenchoBlock {
  id: string;
  name: string;
  cat: Exclude<BenchoCat, 'all' | 'sounds'> | 'ai' | 'chat' | 'command-menu' | 'dashboard' | 'dialog' | 'file-upload' | 'form-layout' | 'grid-list' | 'login' | 'onboarding' | 'sidebar' | 'stats' | 'table';
  desc: string;
  kind: BenchoKind;
  accent?: string;
  source?: 'bencho' | 'reactbits' | 'blocksso';
  cats?: string[];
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


  /* blocks.so sections: full UI blocks (github.com/ephraimduncan/blocks, MIT), mounted live via the same iframe frame as LandingKit. */
  { id: 'bs-ai-01', name: "AI Chat with Voice Input", cat: 'ai', kind: 'bs', desc: "A ai chat with voice input block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["ai"] },
  { id: 'bs-ai-02', name: "AI Chat with Model Selection", cat: 'ai', kind: 'bs', desc: "A ai chat with model selection block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["ai"] },
  { id: 'bs-ai-03', name: "AI Chat Compact Interface", cat: 'ai', kind: 'bs', desc: "A ai chat compact interface block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["ai"] },
  { id: 'bs-ai-04', name: "AI Chat with File Attachments", cat: 'ai', kind: 'bs', desc: "A ai chat with file attachments block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["ai"] },
  { id: 'bs-ai-05', name: "AI Elements Chat", cat: 'ai', kind: 'bs', desc: "A ai elements chat block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["ai"] },
  { id: 'bs-chat-01', name: "Chat Basic", cat: 'chat', kind: 'bs', desc: "A chat basic block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["chat"] },
  { id: 'bs-chat-02', name: "Chat with Model Menu", cat: 'chat', kind: 'bs', desc: "A chat with model menu block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["chat"] },
  { id: 'bs-chat-03', name: "Chat Application", cat: 'chat', kind: 'bs', desc: "A chat application block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["chat"] },
  { id: 'bs-command-menu-01', name: "Command Menu with Groups", cat: 'command-menu', kind: 'bs', desc: "A command menu with groups block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["command-menu"] },
  { id: 'bs-command-menu-02', name: "Command Menu with Keyboard Shortcuts", cat: 'command-menu', kind: 'bs', desc: "A command menu with keyboard shortcuts block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["command-menu"] },
  { id: 'bs-command-menu-03', name: "Command Menu with Documentation Search", cat: 'command-menu', kind: 'bs', desc: "A command menu with documentation search block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["command-menu"] },
  { id: 'bs-command-menu-04', name: "Command Menu with Global Search", cat: 'command-menu', kind: 'bs', desc: "A command menu with global search block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["command-menu"] },
  { id: 'bs-dashboard-01', name: "Dashboard with Revenue and Customers", cat: 'dashboard', kind: 'bs', desc: "A dashboard with revenue and customers block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dashboard"] },
  { id: 'bs-dialog-01', name: "Dialog Confirmation", cat: 'dialog', kind: 'bs', desc: "A dialog confirmation block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-02', name: "Dialog with Warning Icon", cat: 'dialog', kind: 'bs', desc: "A dialog with warning icon block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-03', name: "Dialog with Input Field", cat: 'dialog', kind: 'bs', desc: "A dialog with input field block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-04', name: "Dialog with Two Buttons", cat: 'dialog', kind: 'bs', desc: "A dialog with two buttons block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-05', name: "Dialog with Password Confirmation", cat: 'dialog', kind: 'bs', desc: "A dialog with password confirmation block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-06', name: "Dialog with Privacy Toggle", cat: 'dialog', kind: 'bs', desc: "A dialog with privacy toggle block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-07', name: "Dialog with Member List", cat: 'dialog', kind: 'bs', desc: "A dialog with member list block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-08', name: "Dialog with Email and Password Fields", cat: 'dialog', kind: 'bs', desc: "A dialog with email and password fields block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-09', name: "Dialog with Link Share and Toggles", cat: 'dialog', kind: 'bs', desc: "A dialog with link share and toggles block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-10', name: "Dialog with Calendar and Time Picker", cat: 'dialog', kind: 'bs', desc: "A dialog with calendar and time picker block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-11', name: "Dialog Multi-Step Wizard", cat: 'dialog', kind: 'bs', desc: "A dialog multi-step wizard block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-dialog-12', name: "Dialog with Avatar Upload", cat: 'dialog', kind: 'bs', desc: "A dialog with avatar upload block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["dialogs"] },
  { id: 'bs-file-upload-01', name: "File Upload with Preview", cat: 'file-upload', kind: 'bs', desc: "A file upload with preview block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["file-upload"] },
  { id: 'bs-file-upload-02', name: "File Upload Simple", cat: 'file-upload', kind: 'bs', desc: "A file upload simple block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["file-upload"] },
  { id: 'bs-file-upload-03', name: "File Upload Multi-File Dropzone", cat: 'file-upload', kind: 'bs', desc: "A file upload multi-file dropzone block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["file-upload"] },
  { id: 'bs-file-upload-04', name: "File Upload Drag & Drop", cat: 'file-upload', kind: 'bs', desc: "A file upload drag & drop block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["file-upload"] },
  { id: 'bs-file-upload-05', name: "File Upload with Progress", cat: 'file-upload', kind: 'bs', desc: "A file upload with progress block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["file-upload"] },
  { id: 'bs-file-upload-06', name: "File Upload with Status Sections", cat: 'file-upload', kind: 'bs', desc: "A file upload with status sections block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["file-upload"] },
  { id: 'bs-form-layout-01', name: "Form with Workspace Fields", cat: 'form-layout', kind: 'bs', desc: "A form with workspace fields block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["form-layout"] },
  { id: 'bs-form-layout-02', name: "Form with Side Labels", cat: 'form-layout', kind: 'bs', desc: "A form with side labels block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["form-layout"] },
  { id: 'bs-form-layout-03', name: "Form with Checkbox Settings", cat: 'form-layout', kind: 'bs', desc: "A form with checkbox settings block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["form-layout"] },
  { id: 'bs-form-layout-04', name: "Form with Package Selection", cat: 'form-layout', kind: 'bs', desc: "A form with package selection block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["form-layout"] },
  { id: 'bs-form-layout-05', name: "Form with Plan Selection", cat: 'form-layout', kind: 'bs', desc: "A form with plan selection block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["form-layout"] },
  { id: 'bs-grid-list-01', name: "Grid List with Dropdown", cat: 'grid-list', kind: 'bs', desc: "A grid list with dropdown block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["grid-list"] },
  { id: 'bs-grid-list-02', name: "Grid List with Links", cat: 'grid-list', kind: 'bs', desc: "A grid list with links block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["grid-list"] },
  { id: 'bs-grid-list-03', name: "Grid List with Icons", cat: 'grid-list', kind: 'bs', desc: "A grid list with icons block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["grid-list"] },
  { id: 'bs-login-01', name: "Login with Email and Google", cat: 'login', kind: 'bs', desc: "A login with email and google block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-02', name: "Login with Email, Password and Google", cat: 'login', kind: 'bs', desc: "A login with email, password and google block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-03', name: "Login with Email and Password", cat: 'login', kind: 'bs', desc: "A login with email and password block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-04', name: "Login with Social Buttons", cat: 'login', kind: 'bs', desc: "A login with social buttons block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-05', name: "Login Card Signup Form", cat: 'login', kind: 'bs', desc: "A login card signup form block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-06', name: "Login with Magic Link and SSO", cat: 'login', kind: 'bs', desc: "A login with magic link and sso block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-07', name: "Login Full Page with Icons", cat: 'login', kind: 'bs', desc: "A login full page with icons block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-08', name: "Login with SSO", cat: 'login', kind: 'bs', desc: "A login with sso block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-login-09', name: "Login Signup with Role Selection", cat: 'login', kind: 'bs', desc: "A login signup with role selection block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["login"] },
  { id: 'bs-onboarding-01', name: "Onboarding", cat: 'onboarding', kind: 'bs', desc: "A onboarding block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["onboarding"] },
  { id: 'bs-onboarding-02', name: "Onboarding Workspace Setup", cat: 'onboarding', kind: 'bs', desc: "A onboarding workspace setup block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["onboarding"] },
  { id: 'bs-onboarding-03', name: "Onboarding Steps with Progress", cat: 'onboarding', kind: 'bs', desc: "A onboarding steps with progress block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["onboarding"] },
  { id: 'bs-onboarding-04', name: "Onboarding Accordion", cat: 'onboarding', kind: 'bs', desc: "A onboarding accordion block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["onboarding"] },
  { id: 'bs-onboarding-05', name: "Onboarding Activity Feed", cat: 'onboarding', kind: 'bs', desc: "A onboarding activity feed block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["onboarding"] },
  { id: 'bs-onboarding-06', name: "Onboarding Timeline", cat: 'onboarding', kind: 'bs', desc: "A onboarding timeline block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["onboarding"] },
  { id: 'bs-onboarding-07', name: "Onboarding Deploy Pipeline", cat: 'onboarding', kind: 'bs', desc: "A onboarding deploy pipeline block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["onboarding"] },
  { id: 'bs-sidebar-01', name: "Sidebar Collapsible Sections", cat: 'sidebar', kind: 'bs', desc: "A sidebar collapsible sections block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["sidebar"] },
  { id: 'bs-sidebar-02', name: "Sidebar Dashboard Inset", cat: 'sidebar', kind: 'bs', desc: "A sidebar dashboard inset block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["sidebar"] },
  { id: 'bs-sidebar-03', name: "Sidebar Dashboard Floating", cat: 'sidebar', kind: 'bs', desc: "A sidebar dashboard floating block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["sidebar"] },
  { id: 'bs-sidebar-04', name: "Sidebar Double-Sided Mail", cat: 'sidebar', kind: 'bs', desc: "A sidebar double-sided mail block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["sidebar"] },
  { id: 'bs-sidebar-05', name: "Sidebar Double-Sided", cat: 'sidebar', kind: 'bs', desc: "A sidebar double-sided block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["sidebar"] },
  { id: 'bs-sidebar-06', name: "Sidebar Replacement", cat: 'sidebar', kind: 'bs', desc: "A sidebar replacement block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["sidebar"] },
  { id: 'bs-stats-01', name: "Stats with Trending", cat: 'stats', kind: 'bs', desc: "A stats with trending block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-02', name: "Stats with Borders", cat: 'stats', kind: 'bs', desc: "A stats with borders block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-03', name: "Stats with Card Layout", cat: 'stats', kind: 'bs', desc: "A stats with card layout block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-04', name: "Stats with Badges", cat: 'stats', kind: 'bs', desc: "A stats with badges block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-05', name: "Stats with Links", cat: 'stats', kind: 'bs', desc: "A stats with links block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-06', name: "Stats with Status", cat: 'stats', kind: 'bs', desc: "A stats with status block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-07', name: "Stats with Circular Progress", cat: 'stats', kind: 'bs', desc: "A stats with circular progress block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-08', name: "Stats with Circular Progress and Links", cat: 'stats', kind: 'bs', desc: "A stats with circular progress and links block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-09', name: "Stats with Progress", cat: 'stats', kind: 'bs', desc: "A stats with progress block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-10', name: "Stats with Area Chart", cat: 'stats', kind: 'bs', desc: "A stats with area chart block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-11', name: "Stats Dashboard with Progress Bars", cat: 'stats', kind: 'bs', desc: "A stats dashboard with progress bars block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-12', name: "Stats Usage Dashboard", cat: 'stats', kind: 'bs', desc: "A stats usage dashboard block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-13', name: "Stats with Segmented Progress", cat: 'stats', kind: 'bs', desc: "A stats with segmented progress block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-14', name: "Stats with Usage Breakdown", cat: 'stats', kind: 'bs', desc: "A stats with usage breakdown block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-stats-15', name: "Stats with Value Breakdown", cat: 'stats', kind: 'bs', desc: "A stats with value breakdown block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["stats"] },
  { id: 'bs-table-01', name: "Table with Accordion", cat: 'table', kind: 'bs', desc: "A table with accordion block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["tables"] },
  { id: 'bs-table-02', name: "Table with Actions", cat: 'table', kind: 'bs', desc: "A table with actions block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["tables"] },
  { id: 'bs-table-03', name: "Table with Filters", cat: 'table', kind: 'bs', desc: "A table with filters block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["tables"] },
  { id: 'bs-table-04', name: "Table with Grouped Rows", cat: 'table', kind: 'bs', desc: "A table with grouped rows block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["tables"] },
  { id: 'bs-table-05', name: "Data Table", cat: 'table', kind: 'bs', desc: "A data table block.", source: 'blocksso', screens: ['touch', 'self'], cats: ["tables"] },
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

/* blocks.so sections drop as live iframe blocks (same frame path as LandingKit),
   with a card behind as the loading placeholder. */
export function buildBlockssoNodes(
  tokens: DesignTokens, c: { x: number; y: number }, block: BenchoBlock,
): SceneNode[] {
  const fam = block.cat;
  const base = buildCardNodes(tokens, c, {
    kitId: 'blocksso-section',
    eyebrow: 'BLOCKS.SO \u00b7 ' + fam.toUpperCase(),
    title: block.name,
    subtitle: 'blocks.so \u00b7 MIT',
    action: 'BLOCKS.SO \u2192',
  });
  const W = 420;
  const H = 262;
  return base.map((n) => ({
    ...n,
    width: W,
    height: H,
    x: Math.round(c.x - W / 2),
    y: Math.round(c.y - H / 2),
    bsId: block.id.replace(/^bs-/, ''),
    cornerRadius: 10,
  }));
}
