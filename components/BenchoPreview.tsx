/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Static miniatures of the real bencho.dev blocks (github.com/cabralorenzo/bencho),
 * drawn to match each block's live look on a 160x90 canvas.
 */
import React from 'react';
import type { BenchoKind } from '../services/benchoKit';

const INK = '#18181B';
const MID = '#52525B';
const MID2 = '#71717A';
const LIGHT = '#D4D4D8';
const PAPER = '#F4F4F5';
const ACC = '#EB631B';

const bars = (cx: number, base: number, hs: number[], color: string, w = 5, gap = 3) =>
  hs.map((h, i) => (
    <rect key={i} x={cx + i * (w + gap)} y={base - h} width={w} height={h} rx={2} fill={color} />
  ));

export const BenchoPreview: React.FC<{ kind: BenchoKind; accent?: string; variant?: string }> = ({ kind, accent }) => {
  switch (kind) {
    case 'like':
      return (
        <>
          {[[36, 16, ACC], [50, 10, '#F59E0B'], [66, 18, '#2563EB'], [28, 26, '#059669'], [74, 28, ACC]].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={2.4} fill={c as string} />
          ))}
          <rect x={24} y={32} width={44} height={30} rx={8} fill={INK} />
          <text x={46} y={54} textAnchor="middle" fontSize={17} fill="#FFFFFF">♥</text>
          <text x={78} y={53} fontSize={14} fontFamily="monospace" fill={INK}>2,481</text>
        </>
      );
    case 'drop':
      return (
        <>
          <rect x={28} y={32} width={104} height={26} rx={13} fill={MID2} />
          <ellipse cx={54} cy={41} rx={13} ry={10} fill="#2563EB" />
          <circle cx={68} cy={45} r={12} fill="#2563EB" />
        </>
      );
    case 'wake':
      return (
        <>
          {bars(24, 74, [6, 9, 13, 18, 24, 31, 38, 44, 38, 31, 24, 18, 13, 9, 6], INK)}
          <circle cx={122} cy={22} r={6} fill="none" stroke={MID} strokeWidth={1.5} />
        </>
      );
    case 'heat': {
      if (accent === 'ink') {
        return (
          <>
            {Array.from({ length: 55 }, (_, i) => {
              const x = 26 + (i % 11) * 11;
              const y = 18 + Math.floor(i / 11) * 12;
              return <circle key={i} cx={x} cy={y} r={2.2} fill={i % 4 === 0 ? INK : MID2} />;
            })}
          </>
        );
      }
      return (
        <>
          {Array.from({ length: 55 }, (_, i) => {
            const x = 26 + (i % 11) * 11;
            const y = 18 + Math.floor(i / 11) * 12;
            const d = Math.hypot(x - 80, y - 44) / 70;
            const t = Math.max(0, 1 - d);
            return <circle key={i} cx={x} cy={y} r={3.4} fill={`rgb(${Math.round(120 + 135 * t)},${Math.round(140 + 40 * t)},${Math.round(200 - 160 * t)})`} />;
          })}
        </>
      );
    }
    case 'sling':
      return (
        <>
          <rect x={16} y={62} width={10} height={10} rx={2} fill={MID2} />
          <rect x={134} y={62} width={10} height={10} rx={2} fill={MID2} />
          <line x1={26} y1={64} x2={88} y2={44} stroke={MID} strokeWidth={2} />
          <line x1={134} y1={64} x2={96} y2={44} stroke={MID} strokeWidth={2} />
          <circle cx={92} cy={42} r={11} fill={ACC} />
        </>
      );
    case 'counter':
      return (
        <>
          <text x={14} y={50} fontSize={18} fontFamily="monospace" fill={MID}>-</text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              {i === 0 && <text x={46} y={30} fontSize={9} fontFamily="monospace" fill={MID2}>3</text>}
              <rect x={44 + i * 28} y={32} width={22} height={30} rx={3} fill={INK} />
              <text x={55 + i * 28} y={53} textAnchor="middle" fontSize={14} fontFamily="monospace" fill="#FFFFFF">{[8, 4, 2, 7][i]}</text>
            </g>
          ))}
          <text x={146} y={50} fontSize={18} fontFamily="monospace" fill={MID}>+</text>
        </>
      );
    case 'check':
      return (
        <>
          <rect x={24} y={22} width={18} height={18} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
          <path d="M28 31 l5 5 l9 -10" fill="none" stroke="#059669" strokeWidth={2.5} strokeLinecap="round" />
          <text x={50} y={36} fontSize={12} fill={INK} textDecoration="line-through">Water the plants</text>
          <rect x={24} y={52} width={18} height={18} rx={3} fill="#FFFFFF" stroke={MID2} strokeWidth={1.5} />
          <text x={50} y={66} fontSize={12} fill={MID}>Reply to Sam</text>
        </>
      );
    case 'tower':
      return (
        <>
          <rect x={28} y={62} width={66} height={16} rx={3} fill={MID} />
          <rect x={34} y={42} width={66} height={16} rx={3} fill={MID2} />
          <g transform="rotate(-5 84 30)">
            <rect x={50} y={22} width={66} height={16} rx={3} fill={INK} />
          </g>
        </>
      );
    case 'stack':
      return (
        <>
          <rect x={28} y={30} width={52} height={40} rx={4} fill="#A1A1AA" />
          <rect x={44} y={26} width={52} height={40} rx={4} fill={MID2} />
          <rect x={62} y={22} width={52} height={40} rx={4} fill={accent === 'lean' ? '#2563EB' : ACC} transform={accent === 'lean' ? 'rotate(-4 88 42)' : undefined} />
        </>
      );
    case 'wave': {
      const hs = [8, 14, 22, 30, 24, 16, 22, 30, 24, 14, 8];
      return (
        <>
          {accent !== 'orbs' && (
            <>
              <circle cx={30} cy={40} r={11} fill="#2563EB" />
              <circle cx={46} cy={34} r={9} fill="#A1A1AA" />
            </>
          )}
          {bars(70, 56, hs, INK, 4, 3)}
        </>
      );
    }
    case 'glass':
      return (
        <>
          <rect x={accent === 'tilt' ? 44 : 34} y={18} width={92} height={56} rx={6} fill={PAPER} stroke={MID} strokeWidth={1} transform={accent === 'tilt' ? 'rotate(-4 90 46)' : undefined} />
          <circle cx={62} cy={46} r={12} fill={ACC} opacity={0.45} />
          <circle cx={96} cy={40} r={14} fill="#2563EB" opacity={0.4} />
          <circle cx={82} cy={56} r={10} fill="#F59E0B" opacity={0.45} />
          <circle cx={84} cy={44} r={15} fill="#FFFFFF" opacity={0.35} stroke={MID2} strokeWidth={1.2} />
        </>
      );
    case 'steps':
      return (
        <>
          <rect x={26} y={34} width={30} height={9} rx={4} fill={INK} />
          <rect x={62} y={34} width={30} height={9} rx={4} fill={MID} />
          <rect x={98} y={34} width={30} height={9} rx={4} fill={LIGHT} />
          <circle cx={34} cy={64} r={5} fill={INK} />
          <circle cx={72} cy={64} r={5} fill={MID2} />
          <circle cx={110} cy={64} r={5} fill={MID2} />
          <path d="M34 44 v14 M72 44 v14 M110 44 v14" stroke={LIGHT} strokeWidth={1} strokeDasharray="2 3" />
        </>
      );
    case 'palette':
      return (
        <>
          {['#EB631B', '#F59E0B', '#2563EB', '#059669', INK].map((c, i) => (
            <rect key={c} x={26 + i * 24} y={34} width={20} height={20} rx={4} fill={c} />
          ))}
        </>
      );
    case 'field':
      return (
        <>
          <text x={24} y={30} fontSize={9} fill={MID}>Display name</text>
          <rect x={24} y={38} width={112} height={22} rx={3} fill="#FFFFFF" stroke={MID} strokeWidth={1.2} />
          <text x={31} y={53} fontSize={11} fill={INK}>Maya Anderson</text>
          <circle cx={128} cy={49} r={2.4} fill={ACC} />
        </>
      );
    case 'code':
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <rect x={26 + i * 19} y={34} width={15} height={24} rx={3} fill="#FFFFFF" stroke={i < 2 ? INK : MID2} strokeWidth={i < 2 ? 2 : 1} />
              {i < 2 && <text x={33.5 + i * 19} y={50} textAnchor="middle" fontSize={12} fontFamily="monospace" fill={INK}>{i === 0 ? '4' : '7'}</text>}
            </g>
          ))}
        </>
      );
    case 'pill':
      return (
        <>
          <rect x={24} y={34} width={112} height={24} rx={12} fill={INK} />
          {accent === 'faces'
            ? [[52, 46, '#2563EB'], [66, 46, '#059669'], [80, 46, '#F59E0B']].map(([x, y, c], i) => (
                <circle key={i} cx={x as number} cy={y as number} r={8} fill={c as string} stroke="#FFFFFF" strokeWidth={1.5} />
              ))
            : ['#F59E0B', '#2563EB', '#EF4444'].map((c, i) => (
                <circle key={c} cx={52 + i * 16} cy={46} r={6} fill={c} />
              ))}
          <rect x={58} y={66} width={46} height={13} rx={6.5} fill={MID} />
        </>
      );
    case 'dock':
      return (
        <>
          {[26, 56, 80, 104, 134].map((x, i) => {
            const r = 8 + Math.max(0, 8 - Math.abs(x - 80) * 0.18);
            return <circle key={i} cx={x} cy={58} r={r} fill={i === 2 ? ACC : MID} />;
          })}
        </>
      );
    case 'menu':
      return (
        <>
          <rect x={22} y={38} width={42} height={18} rx={9} fill={INK} />
          <circle cx={34} cy={47} r={3} fill={ACC} />
          {[[78, 22, 40], [86, 40, 46], [78, 58, 36]].map(([x, y, w], i) => (
            <rect key={i} x={x} y={y} width={w} height={14} rx={7} fill={MID} />
          ))}
        </>
      );
    case 'coins':
      return (
        <>
          <circle cx={44} cy={44} r={16} fill="#F59E0B" />
          <text x={44} y={49} textAnchor="middle" fontSize={11} fill={INK}>$</text>
          <circle cx={96} cy={44} r={16} fill={MID} />
          <text x={70} y={49} textAnchor="middle" fontSize={13} fill={INK}>⇄</text>
        </>
      );
    case 'toast':
      return (
        <>
          <rect x={28} y={22} width={104} height={15} rx={4} fill="#A1A1AA" />
          <rect x={24} y={37} width={104} height={15} rx={4} fill={MID} />
          <rect x={20} y={52} width={104} height={15} rx={4} fill={INK} />
        </>
      );
    case 'eyes':
      return (
        <>
          <rect x={56} y={24} width={48} height={40} rx={8} fill={MID} />
          <circle cx={72} cy={44} r={7} fill="#FFFFFF" />
          <circle cx={92} cy={44} r={7} fill="#FFFFFF" />
          <circle cx={74} cy={46} r={3} fill={INK} />
          <circle cx={90} cy={42} r={3} fill={INK} />
        </>
      );
    case 'particles':
      return (
        <>
          <circle cx={80} cy={44} r={24} fill="none" stroke={ACC} strokeWidth={1.2} strokeDasharray="3 4" />
          {[[56, 30], [98, 26], [112, 52], [48, 58], [72, 66], [100, 62], [86, 40], [64, 44], [110, 34], [52, 40], [92, 52], [70, 58]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2.6} fill={INK} />
          ))}
        </>
      );
    case 'accordion':
      return (
        <>
          <rect x={24} y={24} width={28} height={48} fill={MID2} />
          <rect x={56} y={20} width={48} height={52} fill={ACC} />
          <rect x={108} y={24} width={28} height={48} fill={MID2} />
        </>
      );
    case 'node':
      return (
        <>
          <rect x={34} y={24} width={92} height={48} rx={6} fill={PAPER} stroke={MID} strokeWidth={1.2} />
          <rect x={106} y={18} width={24} height={12} rx={3} fill={INK} />
          <circle cx={48} cy={38} r={4} fill={ACC} />
          <rect x={58} y={35} width={54} height={6} rx={3} fill={LIGHT} />
          <rect x={42} y={54} width={60} height={5} rx={2.5} fill={MID2} />
        </>
      );
    case 'bars': {
      const seg = [40, 26, 46, 32, 52, 30];
      return (
        <>
          {seg.map((h, i) => (
            <g key={i}>
              <rect x={30 + i * 18} y={72 - h} width={10} height={h * 0.62} rx={2} fill={i % 2 ? ACC : INK} />
              <rect x={30 + i * 18} y={72 - h - h * 0.32} width={10} height={h * 0.32} rx={2} fill="#2563EB" />
            </g>
          ))}
          <line x1={26} y1={73} x2={136} y2={73} stroke={LIGHT} strokeWidth={1.5} />
        </>
      );
    }
    case 'scrub':
      return (
        <>
          {[32, 48, 64, 80, 96, 112, 128].map((x) => (
            <line key={x} x1={x} y1={28} x2={x} y2={34} stroke={MID2} strokeWidth={1} />
          ))}
          <rect x={24} y={44} width={112} height={7} rx={3.5} fill={LIGHT} />
          <rect x={24} y={44} width={60} height={7} rx={3.5} fill={INK} />
          <rect x={78} y={38} width={13} height={19} rx={4} fill={accent === 'confirm' ? ACC : INK} />
        </>
      );
    case 'bill':
      return (
        <>
          <rect x={34} y={30} width={70} height={36} rx={3} fill="#34D399" />
          <rect x={30} y={34} width={70} height={36} rx={3} fill="#10B981" />
          <circle cx={64} cy={52} r={8} fill="#065F46" />
        </>
      );
    case 'compare':
      return (
        <>
          <rect x={24} y={24} width={56} height={44} fill="#A1A1AA" />
          <rect x={82} y={24} width={54} height={44} fill={MID} />
          <line x1={81} y1={20} x2={81} y2={72} stroke="#FFFFFF" strokeWidth={2.5} />
        </>
      );
    case 'sign':
      return (
        <>
          <rect x={22} y={22} width={116} height={50} rx={4} fill={PAPER} stroke={MID} strokeWidth={1} />
          <path d="M34 56 C52 20 66 62 84 38 C94 24 104 50 126 44" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        </>
      );
    case 'pull':
      return (
        <>
          <path d="M80 14 v12 M74 22 l6 8 l6 -8" fill="none" stroke={MID} strokeWidth={2} strokeLinecap="round" />
          <rect x={40} y={36} width={80} height={36} rx={6} fill={PAPER} stroke={MID} strokeWidth={1.2} />
        </>
      );
    case 'ball':
      return (
        <>
          <circle cx={80} cy={44} r={17} fill={ACC} />
          <path d="M56 34 q-6 10 0 22 M104 34 q6 10 0 22" fill="none" stroke={MID2} strokeWidth={1.5} />
        </>
      );
    case 'select':
      return (
        <>
          <rect x={30} y={22} width={100} height={14} rx={3} fill={LIGHT} />
          <rect x={26} y={40} width={108} height={18} rx={4} fill={ACC} />
          <circle cx={36} cy={49} r={4} fill="#FFFFFF" />
          <rect x={30} y={64} width={100} height={14} rx={3} fill={LIGHT} />
        </>
      );
    case 'ratio':
      return (
        <>
          <rect x={44} y={26} width={64} height={42} rx={3} fill={PAPER} stroke={INK} strokeWidth={1.6} />
          <text x={30} y={50} fontSize={10} fontFamily="monospace" fill={MID}>4:3</text>
          <text x={118} y={50} fontSize={10} fontFamily="monospace" fill={ACC}>1:1</text>
        </>
      );
    default:
      return null;
  }
};
