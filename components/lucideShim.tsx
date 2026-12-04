/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * lucideShim: vite aliases the bare 'lucide-react' specifier here (exact match
 * only). Icons used by bencho blocks are wrapped so a block's icons swap to
 * real catalog path atoms when the block's node carries iconOverrides;
 * everything else passes straight through. The shim's own imports use the
 * package's real entry path, which the exact-match alias does not touch.
 */
// @ts-ignore - resolved by the bundler to the real lucide-react entry
import * as Lucide from 'lucide-react/dist/esm/lucide-react.js';
import { wrapLucide } from '../services/blockIcons';

// @ts-ignore - real lucide entry (see above)
export {
  ArrowDown, ArrowRight, ArrowUp, Bookmark, Check, ChevronDown, CircleX, Copy,
  Eye, EyeOff, FileText, Folder, GitCommitHorizontal, House, Info, Link2,
  Minus, Plus, RefreshCw, Search, Settings2, SkipBack, SkipForward, SmilePlus,
  Table2, TriangleAlert, User, X,
} from 'lucide-react/dist/esm/lucide-react.js';

export const CircleCheck = wrapLucide('CircleCheck', Lucide.CircleCheck);
export const Grid2x2 = wrapLucide('Grid2x2', Lucide.Grid2x2);
export const Heart = wrapLucide('Heart', Lucide.Heart);

// @ts-ignore - real lucide entry (see above)
export * from 'lucide-react/dist/esm/lucide-react.js';
