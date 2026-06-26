/**
 * ColorUtils.js
 * Maps color names (including fancy Specialized paint names) to CSS values.
 * Used by ProductCard color dots, FilterColor sidebar, and AdminProducts preview.
 */

export const COLOR_MAP = {
  // ── Basic CSS colors ──────────────────────────────────────────────
  'red':              '#E53E3E',
  'blue':             '#3182CE',
  'green':            '#38A169',
  'yellow':           '#ECC94B',
  'orange':           '#DD6B20',
  'black':            '#1A1A1A',
  'white':            '#F5F5F5',
  'grey':             '#718096',
  'gray':             '#718096',
  'silver':           '#C0C0C0',
  'brown':            '#8B4513',
  'pink':             '#ED64A6',
  'purple':           '#805AD5',
  'cyan':             '#00BCD4',
  'navy':             '#1A237E',
  'teal':             '#00897B',
  'gold':             '#FFD700',
  'maroon':           '#800000',
  'lime':             '#84CC16',
  'indigo':           '#4338CA',

  // ── Gloss finishes ────────────────────────────────────────────────
  'gloss black':               '#1A1A1A',
  'gloss white':               '#F0F0F0',
  'gloss red':                 '#CC0000',
  'gloss blue':                '#1565C0',
  'gloss green':               '#1B5E20',
  'gloss orange':              '#E65100',
  'gloss yellow':              '#F9A825',
  'gloss silver':              '#B0BEC5',
  'gloss grey':                '#607D8B',
  'gloss gray':                '#607D8B',
  'gloss carbon':              '#2D2D2D',
  'gloss tarmac':              '#37474F',
  'gloss purple':              '#6A1B9A',
  'gloss teal':                '#00695C',
  'gloss gold':                '#FFB300',
  'gloss maroon':              '#880E4F',

  // ── Satin finishes ────────────────────────────────────────────────
  'satin black':               '#2D2D2D',
  'satin white':               '#E8E8E8',
  'satin red':                 '#B71C1C',
  'satin blue':                '#0D47A1',
  'satin green':               '#1B5E20',
  'satin silver':              '#9E9E9E',
  'satin grey':                '#546E7A',
  'satin gray':                '#546E7A',

  // ── Metallic finishes ─────────────────────────────────────────────
  'metallic':                          '#8D9DB6',
  'metallic white':                    '#ECEFF1',
  'metallic black':                    '#263238',
  'metallic blue':                     '#1A237E',
  'metallic red':                      '#B71C1C',
  'metallic silver':                   '#90A4AE',
  'metallic grey':                     '#607D8B',
  'metallic gray':                     '#607D8B',
  'metallic green':                    '#1B5E20',
  'metallic gold':                     '#F9A825',

  // ── Gloss Metal ───────────────────────────────────────────────────
  'gloss metal':               '#B0BEC5',
  'satin metal':               '#90A4AE',
  'brushed metal':             '#9E9E9E',
  'matte metal':               '#78909C',

  // ── Satin Metallic compound names ────────────────────────────────
  'satin metallic':                    '#8D9DB6',
  'satin metallic black':              '#263238',
  'satin metallic white':              '#ECEFF1',
  'satin metallic silver':             '#90A4AE',
  'satin metallic blue':               '#1565C0',
  'satin metallic red':                '#C62828',
  'satin metallic deep marine':        '#1A3C5E',  // deep ocean blue
  'satin metallic deep green':         '#1B4332',
  'satin metallic forest green':       '#2D6A4F',
  'satin metallic midnight':           '#1A1A2E',
  'satin metallic charcoal':           '#37474F',
  'satin metallic gold':               '#F4A700',
  'satin metallic copper':             '#B87333',
  'satin metallic gunmetal':           '#4A4A4A',
  'satin metallic titanium':           '#878681',

  // ── Matte finishes ────────────────────────────────────────────────
  'matte black':               '#212121',
  'matte white':               '#EEEEEE',
  'matte red':                 '#C62828',
  'matte blue':                '#1565C0',
  'matte green':               '#1B5E20',
  'matte grey':                '#546E7A',
  'matte gray':                '#546E7A',
  'matte silver':              '#B0BEC5',
  'matte carbon':              '#37474F',

  // ── Carbon & special ─────────────────────────────────────────────
  'carbon':                    '#2D2D2D',
  'carbon black':              '#1C1C1C',
  'raw carbon':                '#3D3D3D',
  'smoke':                     '#6D6D6D',
  'slate':                     '#475569',
  'cobalt':                    '#1E40AF',
  'crimson':                   '#DC143C',
  'pearl':                     '#F0EAD6',
  'pearl white':               '#F8F4E8',
  'pearl black':               '#1A1A2E',
  'emerald':                   '#10B981',
  'sapphire':                  '#1D4ED8',
  'ruby':                      '#DC143C',
  'electric blue':             '#0080FF',
  'ice blue':                  '#B0E0FF',
  'sky blue':                  '#87CEEB',
  'deep blue':                 '#003580',
  'midnight blue':             '#191970',
  'deep marine':               '#1A3C5E',
  'marine blue':               '#1F5F8B',
  'ocean blue':                '#006994',
  'stone grey':                '#8A9BA8',
  'storm grey':                '#64748B',
  'sand':                      '#C2B280',
  'desert tan':                '#D2B48C',
  'olive':                     '#808000',
  'sage':                      '#B2AC88',
  'forest':                    '#228B22',
  'racing green':              '#004225',
  'team red':                  '#CC0000',
  'heritage red':              '#9B1C1C',
};

/**
 * Given a color name (any case), returns the best CSS color string.
 * Falls back to the name itself (so valid CSS colors still work),
 * and finally to '#CCCCCC' if nothing matches.
 */
export function getCssColor(colorName) {
  if (!colorName) return '#CCCCCC';
  const key = colorName.toLowerCase().trim();
  return COLOR_MAP[key] || colorName || '#CCCCCC';
}

/**
 * All available color options for dropdowns / filter panels.
 * Each entry has: { name, css }
 */
export const COLOR_OPTIONS = [
  // Basic
  { name: 'Red',           css: '#E53E3E' },
  { name: 'Blue',          css: '#3182CE' },
  { name: 'Green',         css: '#38A169' },
  { name: 'Yellow',        css: '#ECC94B' },
  { name: 'Orange',        css: '#DD6B20' },
  { name: 'Black',         css: '#1A1A1A' },
  { name: 'White',         css: '#F5F5F5' },
  { name: 'Grey',          css: '#718096' },
  { name: 'Silver',        css: '#C0C0C0' },
  { name: 'Brown',         css: '#8B4513' },
  { name: 'Purple',        css: '#805AD5' },
  { name: 'Navy',          css: '#1A237E' },
  { name: 'Teal',          css: '#00897B' },
  { name: 'Gold',          css: '#FFD700' },
  // Gloss
  { name: 'Gloss Black',   css: '#1A1A1A' },
  { name: 'Gloss White',   css: '#F0F0F0' },
  { name: 'Gloss Red',     css: '#CC0000' },
  { name: 'Gloss Blue',    css: '#1565C0' },
  { name: 'Gloss Carbon',  css: '#2D2D2D' },
  { name: 'Gloss Metal',   css: '#B0BEC5' },
  // Satin
  { name: 'Satin Black',   css: '#2D2D2D' },
  { name: 'Satin Red',     css: '#B71C1C' },
  { name: 'Satin Blue',    css: '#0D47A1' },
  { name: 'Satin Silver',  css: '#9E9E9E' },
  // Metallic
  { name: 'Metallic',               css: '#8D9DB6' },
  { name: 'Metallic Silver',        css: '#90A4AE' },
  { name: 'Metallic Blue',          css: '#1A237E' },
  { name: 'Metallic Black',         css: '#263238' },
  { name: 'Satin Metallic Deep Marine', css: '#1A3C5E' },
  { name: 'Satin Metallic Charcoal',    css: '#37474F' },
  { name: 'Satin Metallic Gold',        css: '#F4A700' },
  { name: 'Satin Metallic Titanium',    css: '#878681' },
  // Matte
  { name: 'Matte Black',   css: '#212121' },
  { name: 'Matte White',   css: '#EEEEEE' },
  { name: 'Matte Carbon',  css: '#37474F' },
  // Special
  { name: 'Carbon',        css: '#2D2D2D' },
  { name: 'Deep Marine',   css: '#1A3C5E' },
  { name: 'Marine Blue',   css: '#1F5F8B' },
  { name: 'Electric Blue', css: '#0080FF' },
  { name: 'Racing Green',  css: '#004225' },
  { name: 'Pearl White',   css: '#F8F4E8' },
  { name: 'Cobalt',        css: '#1E40AF' },
  { name: 'Crimson',       css: '#DC143C' },
  { name: 'Cast Blue Diffused', css: '#7aa7b2' },
];
