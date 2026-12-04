/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LK_STYLES: the 21 core style variants the LandingKit item pages ship as
 * token themes ([data-style=...] blocks in each kit's lk.css). The bridge
 * script inside every bundled item page swaps these live.
 */
export const LK_STYLES: { id: string; label: string }[] = [
  'art-deco','bauhaus','botanical','claymorphism','cyberpunk','industrial','kinetic',
  'luxury','modern-dark','monochrome','neo-brutalism','newsprint','organic',
  'playful-geometric','professional','retro','saas','sketch','swiss-minimalist',
  'terminal','web3',
].map((id) => ({ id, label: id.replace(/-/g, ' ') }));
