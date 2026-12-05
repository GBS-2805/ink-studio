/** Built-in color-prop defaults, read from each block's own source. Only blocks
 *  whose resting color resolves to a real hex are listed; blocks whose color
 *  props default to empty or a palette name stay absent (the sheet shows them
 *  without a hex readout rather than guessing). Keys are bencho block ids. */
export const BENCHO_COLOR_DEFAULTS: Record<string, Record<string, string>> = {
  'eye-tracker': { tint1: '#3b5bff', tint2: '#179c52', tint3: '#e0307f' },
  'wake-slider': { litColor: '#17181a' },
};
