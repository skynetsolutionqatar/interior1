"""Builds css/themes.css: one full palette per colour pair.
Run from the project folder:  python3 tools/make-themes.py
"""
import colorsys

# name: (label, primary, accent)
THEMES = {
    'warm-earth':  ('Warm Earth',       '#B5583A', '#9CAF88'),
    'luxury':      ('Luxury',           '#6E1E33', '#E6CFA3'),
    'corporate':   ('Modern Corporate', '#1B2A4E', '#F28C38'),
    'nature':      ('Nature',           '#2F5D3A', '#E5A0A8'),
    'minimal':     ('Minimal',          '#111111', '#F3EEE4'),
    'ocean':       ('Ocean',            '#0F6E72', '#FF8A75'),
    'creative':    ('Creative',         '#5B2D8E', '#F5CB3D'),
    'soft-luxury': ('Soft Luxury',      '#6F4E3E', '#DDAAA6'),
    'fresh':       ('Fresh',            '#8FD9BC', '#2E3438'),
    'elegant':     ('Elegant',          '#6B6B2F', '#F2E8C9'),
}

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def lum(c):
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    r, g, b = (f(v / 255) for v in c)
    return .2126 * r + .7152 * g + .0722 * b
def contrast(a, b):
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + .05) / (lo + .05)
def mix(a, b, t): return tuple(round(x + (y - x) * t) for x, y in zip(a, b))
def tone(c, light, sat):
    """Same hue as c, with the given lightness and at most the given saturation."""
    h, _, s = colorsys.rgb_to_hls(*(v / 255 for v in c))
    return tuple(round(v * 255) for v in colorsys.hls_to_rgb(h, light, min(s, sat)))
def until(c, toward, bgs, ratio):
    """Shift c toward black or white until it reads against every background."""
    t = 0.0
    while any(contrast(mix(c, toward, t), b) < ratio for b in bgs) and t < 1: t += .02
    return mix(c, toward, t)

WHITE, BLACK = (255, 255, 255), (0, 0, 0)

def palette(primary, accent):
    p, a = rgb(primary), rgb(accent)
    light = {k: tone(p, l, .28) for k, l in dict(s=.978, low=.952, c=.920, high=.888, top=.830).items()}
    dark = {k: tone(p, l, .30) for k, l in dict(s=.085, low=.115, c=.140, high=.170, top=.215).items()}
    ink, muted = tone(p, .12, .25), tone(p, .27, .18)
    deep = until(p, BLACK, [light['top']], 4.6)
    # the colour used on dark bands: the accent, unless the accent is itself the dark one
    bright = until(p if lum(a) < .15 else a, WHITE, [dark['high']], 6.5)
    tint = mix(light['s'], a, .22 if lum(a) >= .15 else 0)
    if lum(a) < .15: tint = mix(light['s'], p, .28)
    on_dark = tone(p, .945, .25)
    soft = until(mix(on_dark, bright, .25), WHITE, [dark['top']], 9)
    t = {
        'warm-ivory': light['low'], 'soft-beige': soft, 'muted-bronze': mix(bright, dark['s'], .22),
        'charcoal': ink, 'soft-white': light['s'], 'dark-background': dark['s'],
        'light-primary': deep, 'light-on-primary': WHITE,
        'light-primary-container': mix(deep, WHITE, .15), 'light-on-primary-container': WHITE,
        'light-secondary': muted, 'light-on-secondary': WHITE,
        'light-secondary-container': tint, 'light-on-secondary-container': ink,
        'light-surface': light['s'], 'light-surface-container-low': light['low'],
        'light-surface-container': light['c'], 'light-surface-container-high': light['high'],
        'light-surface-container-highest': light['top'],
        'light-on-surface': ink, 'light-on-surface-variant': muted,
        'light-outline': until(tone(p, .5, .15), BLACK, [light['low']], 4.5),
        'light-outline-variant': mix(light['top'], a if lum(a) >= .15 else p, .15),
        'dark-primary': bright, 'dark-on-primary': dark['s'],
        'dark-primary-container': mix(bright, dark['s'], .22), 'dark-on-primary-container': dark['s'],
        'dark-secondary': soft, 'dark-on-secondary': dark['c'],
        'dark-secondary-container': dark['top'], 'dark-on-secondary-container': on_dark,
        'dark-surface': dark['s'], 'dark-surface-container-low': dark['low'],
        'dark-surface-container': dark['c'], 'dark-surface-container-high': dark['high'],
        'dark-surface-container-highest': dark['top'],
        'dark-on-surface': on_dark, 'dark-on-surface-variant': soft,
        'dark-outline': mix(bright, dark['s'], .3), 'dark-outline-variant': tone(p, .28, .22),
    }
    pairs = [('light-on-surface', 'light-surface'), ('light-on-surface-variant', 'light-surface-container-low'),
             ('light-primary', 'light-surface-container-low'), ('light-on-primary', 'light-primary'),
             ('light-on-secondary-container', 'light-secondary-container'), ('light-primary', 'light-secondary-container'),
             ('dark-on-surface-variant', 'dark-surface-container'), ('dark-primary', 'dark-surface-container'),
             ('dark-on-primary', 'dark-primary')]
    worst = min(contrast(t[x], t[y]) for x, y in pairs)
    return t, worst

# the colours the site had before themes, kept so the change can be undone
ORIGINAL = dict(line.split() for line in """
warm-ivory #F5F1EA
soft-beige #D8C9B5
muted-bronze #A68A64
charcoal #252525
soft-white #FAF9F6
dark-background #191919
light-primary #705836
light-on-primary #FFFFFF
light-primary-container #8A704C
light-on-primary-container #FFFBFF
light-secondary #695C4C
light-on-secondary #FFFFFF
light-secondary-container #EFDDC8
light-on-secondary-container #4E453C
light-surface #FAF9F6
light-surface-container-low #F5F1EA
light-surface-container #EDE6DA
light-surface-container-high #E5DDD0
light-surface-container-highest #D8C9B5
light-on-surface #252525
light-on-surface-variant #4E453C
light-outline #7B7167
light-outline-variant #D8C9B5
dark-primary #E1C298
dark-on-primary #291800
dark-primary-container #A68A64
dark-on-primary-container #191919
dark-secondary #D8C9B5
dark-on-secondary #252525
dark-secondary-container #3A342C
dark-on-secondary-container #EDE0D3
dark-surface #191919
dark-surface-container-low #21201E
dark-surface-container #252525
dark-surface-container-high #2F2D2A
dark-surface-container-highest #3A3733
dark-on-surface #F5F1EA
dark-on-surface-variant #D8C9B5
dark-outline #A68A64
dark-outline-variant #4E453C
""".strip().split('\n'))

def block(selector, tokens):
    return selector + ' {\n' + ''.join(f'  --c-{k}: {r} {g} {b};\n' for k, (r, g, b) in tokens.items()) + '}\n'

css = '/* Generated by tools/make-themes.py. Edit that file, not this one. */\n'
css += block(':root[data-theme="original"]', {k: rgb(v) for k, v in ORIGINAL.items()})
for key, (label, primary, accent) in THEMES.items():
    tokens, worst = palette(primary, accent)
    assert worst >= 4.5, (key, round(worst, 2))
    css += block((':root,\n' if key == 'luxury' else '') + f':root[data-theme="{key}"]', tokens)
    hx = lambda k: '#%02X%02X%02X' % tokens[k]
    print(f"| {label} | {primary} | {accent} | {hx('light-surface')} | {hx('light-on-surface')} | {hx('dark-background')} | {worst:.1f}:1 |")
open('css/themes.css', 'w').write(css)
