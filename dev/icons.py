"""TropVerse icon set: one simple line symbol per tool (24 x 24, stroke = currentColor).

Used by dev/site.py for favicons, the tool headers and the GLYPHS table in assets/tropverse.js.
Filled parts carry their own fill="currentColor" stroke="none".
"""
F = 'fill="currentColor" stroke="none"'

GLYPHS = {
    # home: a planet with a ring (the TropVerse orbit)
    "trophub": f'<circle cx="12" cy="12" r="5" {F}/><ellipse cx="12" cy="12" rx="10.5" ry="3.6" transform="rotate(-22 12 12)"/>',
    # languages: two speech bubbles
    "tropyglot": '<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5v4A2.5 2.5 0 0 1 12.5 12H8l-3.5 3v-3.2A2.5 2.5 0 0 1 3 9.5z"/><path d="M18 8.5h.5A2.5 2.5 0 0 1 21 11v4a2.5 2.5 0 0 1-2.5 2.5V21L15 17.5h-3.5A2.5 2.5 0 0 1 9 15v-.5"/>',
    # code: </>
    "tropcode": '<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/><path d="M13.5 4l-3 16"/>',
    # flashcards: two stacked cards
    "tropcards": '<path d="M8.5 3.5h9A2.5 2.5 0 0 1 20 6v11.5"/><rect x="4" y="6.5" width="12.5" height="14" rx="2.5"/>',
    # price lists: a price tag
    "trally": f'<path d="M3 12.6V4.5A1.5 1.5 0 0 1 4.5 3h8.1a1.5 1.5 0 0 1 1.06.44l7 7a1.5 1.5 0 0 1 0 2.12l-8.1 8.1a1.5 1.5 0 0 1-2.12 0l-7-7A1.5 1.5 0 0 1 3 12.6z"/><circle cx="8" cy="8" r="1.6" {F}/>',
    # split costs: one path splitting in two
    "tropsplit": '<path d="M12 21v-7"/><path d="M12 14L6 6"/><path d="M12 14l6-8"/><path d="M4 9V5h4"/><path d="M20 9V5h-4"/>',
    # savings: a stack of coins
    "tropsave": '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6"/><path d="M5 10v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-4"/><path d="M5 14v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-4"/>',
    # travel: a plane
    "traveltropia": '<path d="M21 3L3 10.5l7.2 2.8L13 20.5z"/><path d="M21 3L10.2 13.3"/>',
    # packing: a suitcase
    "troppack": '<rect x="3.5" y="7" width="17" height="13" rx="2.5"/><path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7"/><path d="M8 7v13"/><path d="M16 7v13"/>',
    # time zones: a clock
    "tropzone": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    # palettes: a painter's palette
    "troppalette": f'<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2 0-.6-.3-1-.6-1.4-.3-.4-.6-.8-.6-1.4 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.4" {F}/><circle cx="10" cy="7" r="1.4" {F}/><circle cx="14.8" cy="7.2" r="1.4" {F}/>',
    # px / rem: a ruler
    "tralue": '<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3"/><path d="M10 8v4.5"/><path d="M13.5 8v3"/><path d="M17 8v4.5"/>',
    # QR code
    "tropqr": f'<rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><rect x="14" y="14" width="3" height="3" {F}/><rect x="18" y="18" width="3" height="3" {F}/><rect x="18" y="14" width="2.5" height="2.5" {F}/><rect x="14" y="18" width="2.5" height="2.5" {F}/>',
    # files: a document with a folded corner
    "tropfiles": '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6"/><path d="M9 17h4"/>',
    # text: lines of text
    "troptext": '<path d="M4 6h16"/><path d="M4 10.5h16"/><path d="M4 15h16"/><path d="M4 19.5h9"/>',
    # outfits: a hanger
    "tropfit": '<path d="M12 7.5a2.2 2.2 0 1 1 2.2-2.2c0 1-.8 1.5-1.5 1.9-.5.3-.7.6-.7 1.1V9"/><path d="M12 9l-8.6 6.2c-.9.7-.4 2 .7 2h15.8c1.1 0 1.6-1.3.7-2z"/>',
    # recipes: a chef's hat
    "tropchef": '<path d="M7 14.5a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17.6 6.6 4 4 0 0 1 17 14.5V20H7z"/><path d="M7 17h10"/>',
    # typing: a keyboard
    "troptype": f'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M7.5 14.5h9"/><circle cx="6.5" cy="10" r="1" {F}/><circle cx="10" cy="10" r="1" {F}/><circle cx="13.5" cy="10" r="1" {F}/><circle cx="17" cy="10" r="1" {F}/>',
    # GeoGuessr: a map pin
    # a play drawn on a strategy board: x, o and an arrow
    "tropmeta": '<path d="M4 4l5 5"/><path d="M9 4L4 9"/><circle cx="17.5" cy="17.5" r="3"/><path d="M6.5 14v2.5a3 3 0 0 0 3 3H11"/><path d="M13.5 6.5H19"/><path d="M16.5 3.5l3 3-3 3"/>',
    # notes: a sticky note
    "tropnotes": '<path d="M5 3.5h14A1.5 1.5 0 0 1 20.5 5v10l-5.5 5.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M20.5 15H16.5a1.5 1.5 0 0 0-1.5 1.5v4"/><path d="M7.5 8.5h9"/><path d="M7.5 12.5h6"/>',
    # groceries: a shopping cart
    "tropshop": f'<path d="M2.5 3.5h2.6l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6"/><circle cx="9.5" cy="20" r="1.5" {F}/><circle cx="17" cy="20" r="1.5" {F}/>',
    # budget: a pie chart
    "tropbudget": '<path d="M21 12.5A9 9 0 1 1 11.5 3v9.5z"/><path d="M15 2.8A9 9 0 0 1 21.2 9H15z"/>',
    # gym: a dumbbell
    "tropgym": '<path d="M6.5 7v10"/><path d="M17.5 7v10"/><path d="M3.5 9.5v5"/><path d="M20.5 9.5v5"/><path d="M6.5 12h11"/>',
    # units: two arrows back and forth
    "tropunits": '<path d="M4 8h15"/><path d="M15.5 4.5L19 8l-3.5 3.5"/><path d="M20 16H5"/><path d="M8.5 12.5L5 16l3.5 3.5"/>',
    # passwords: a padlock
    "troppass": f'<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.7" r="1.5" {F}/>',
    # random: a die
    "troppick": f'<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.3" cy="8.3" r="1.5" {F}/><circle cx="12" cy="12" r="1.5" {F}/><circle cx="15.7" cy="15.7" r="1.5" {F}/>',
    # dev tools: curly braces
    "tropdev": '<path d="M8.5 3.5H8A2.5 2.5 0 0 0 5.5 6v3.2c0 1-.8 2-2 2.8 1.2.8 2 1.8 2 2.8V18A2.5 2.5 0 0 0 8 20.5h.5"/><path d="M15.5 3.5h.5A2.5 2.5 0 0 1 18.5 6v3.2c0 1 .8 2 2 2.8-1.2.8-2 1.8-2 2.8V18a2.5 2.5 0 0 1-2.5 2.5h-.5"/>',
    # music: two beamed notes
    "tropmusic": f'<path d="M9 18V5.5l11-2.2V16"/><path d="M9 9.2l11-2.2"/><ellipse cx="6.3" cy="18" rx="2.8" ry="2.3" {F}/><ellipse cx="17.3" cy="16" rx="2.8" ry="2.3" {F}/>',
    # benchmark: a lightning bolt
    "tropbench": f'<path d="M13.5 2.5L4.5 14h7l-1 7.5 9-11.5h-7z" stroke-linejoin="round"/>',
    # drawing: a pencil
    "tropdraw": '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4.5 1.5L5 15z"/><path d="M14.5 5.5l3 3"/>',
    # CSS: rounded box with a shadow
    "tropcss": '<rect x="7.5" y="7.5" width="13" height="13" rx="3.5" stroke-dasharray="2.2 2.4"/><rect x="3.5" y="3.5" width="13" height="13" rx="3.5"/>',
    # sudoku: a 3 x 3 grid
    "tropsudoku": '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17"/><path d="M14.8 3.5v17"/><path d="M3.5 9.2h17"/><path d="M3.5 14.8h17"/>',
    # daily challenges: a calendar with a tick
    "tropgames": f'<path d="M7.500 7h9a5 5 0 0 1 4.900 6l-.800 4a2.200 2.200 0 0 1-3.900.900L14.800 15.500H9.200l-1.900 2.400a2.200 2.200 0 0 1-3.900-.900l-.800-4a5 5 0 0 1 4.900-6z"/><path d="M8.500 9.800v3.400"/><path d="M6.800 11.500h3.400"/><circle cx="15.500" cy="10.500" r="1" {F}/><circle cx="17.500" cy="12.700" r="1" {F}/>',
    "tropdaily": '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 2.8v4"/><path d="M16 2.8v4"/><path d="M8.3 13.2l2.6 2.6 4.8-5"/>',
    # trivia: a light bulb
    "troptrivia": f'<path d="M7.8 8.2a4.2 4.2 0 1 1 6.3 3.6c-1.3.8-2.1 1.7-2.1 3.2v.4"/><circle cx="12" cy="19.6" r="1.6" {F}/>',
}

def svg(sid, size=None, sw=2):
    """Inline SVG for a tool's symbol, or None."""
    g = GLYPHS.get(sid)
    if not g:
        return None
    wh = f' width="{size}" height="{size}"' if size else ""
    return f'<svg class="tv-glyph" viewBox="0 0 24 24"{wh} fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{g}</svg>'
