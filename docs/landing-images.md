# Landing tour pictures: how they were made

The landing tour shows one picture per step. They are AI-generated with ChatGPT's image tool, from the prompts below. Keep this file in step with the pictures, so anyone can remake one in the same style.

## How to generate them

1. Use **one ChatGPT chat** for all eight images. Send prompt 0 first, then 1–7 in order. Staying in one chat keeps the people and the style the same.
2. If a picture comes out with words, letters, numbers or a logo on it, ask: "Same picture, but remove all text, numbers and logos."
3. Save each one as PNG, named as listed (`step-1.png` … `step-7.png`). Skip saving prompt 0's sheet; it's only there to set the style.
4. Upload them in the chat with Claude. Claude converts them to WebP and puts them in `web/landing/`.

## The style (part of every prompt)

> Warm, calm editorial illustration with soft, slightly textured shading, like a premium health app or a Monocle magazine spot illustration. Limited palette: warm paper white (#F3F1EA), soft ink black (#15150F) for outlines and hair, highlighter yellow (#FFD60A) as the single accent colour, natural skin tones, and one muted warm grey. Clean shapes, gentle light, no harsh shadows. Square 1:1, 1024 × 1024, transparent background (if transparency isn't possible, a flat #F3F1EA background). Keep the main subject centred with generous empty space around it, so the picture still reads when cropped to a circle. Absolutely no words, letters, numbers, logos, brand names or watermarks anywhere; any paper or phone screen shows only abstract grey lines and simple shapes.

## The people

- **Mdm Lim**, about 72, Chinese Singaporean, short grey hair, round glasses, a soft floral blouse. Warm, a little unsure with technology, but capable. She is the main character in every picture.
- **Priya**, mid-30s, Indian Singaporean, her helper and close family friend: hair tied back, a simple top, a lanyard. She appears in step 6.
- The setting is a tidy **HDB flat** in Singapore: a small dining table by a window, louvred windows, a potted plant, a tea mug, a wall calendar.

## Prompts

### 0 · Style and character sheet (send first)

> Create a character and style reference sheet for a series of illustrations. [Paste the style paragraph above.] Show Mdm Lim (about 72, Chinese Singaporean, short grey hair, round glasses, soft floral blouse) from the front and in three-quarter view, and Priya (mid-30s, Indian Singaporean, hair tied back, simple top, lanyard) beside her. Plain background. No text or labels.

### 1 · `step-1.png` — Take a photo of the letter

> Same style and characters as the reference sheet. Mdm Lim sits at the small dining table by the window of her HDB flat. An official letter lies flat on the table next to its opened envelope. She holds her phone level above the letter with both hands, about to press a large round button on the screen. The phone screen shows only a simple yellow circle and the letter's outline. Her tea mug sits beside her. Calm, focused expression. [Paste the style paragraph.]

### 2 · `step-2.png` — Letterpal finds what matters

> Same style and characters. A close view over Mdm Lim's shoulder of the letter on the table. Two short lines on the letter are marked with bright highlighter-yellow strokes; the rest of the letter is abstract grey lines with no readable text. Her round glasses are pushed up on her head and she looks relieved, one finger resting beside a yellow mark. [Paste the style paragraph.]

### 3 · `step-3.png` — Read it in your own language

> Same style and characters. Mdm Lim sits comfortably on her sofa reading her phone and smiling. Around the phone float four small rounded cards in a gentle arc, each with a different abstract squiggle pattern to suggest four different scripts (they must not be real letters or characters). One card is highlighted with a yellow edge. [Paste the style paragraph.]

### 4 · `step-4.png` — Or just listen

> Same style and characters. Mdm Lim leans back in a cushioned armchair with her eyes gently closed, holding her phone loosely in her lap, listening. Three soft highlighter-yellow sound arcs rise from the phone. Her reading glasses rest folded on the side table next to her tea. Peaceful, relaxed. [Paste the style paragraph.]

### 5 · `step-5.png` — Know what to do, and by when

> Same style and characters. Mdm Lim stands in her kitchen beside a paper wall calendar. One date square is circled in bold highlighter yellow (no numbers visible, just the grid of squares). She holds up her phone, which shows a simple yellow bell shape, and points at the circled square with a satisfied nod. [Paste the style paragraph.]

### 6 · `step-6.png` — Your family sees it too

> Same style and characters. A split scene in one picture: on the left, Mdm Lim at her dining table holding her phone; on the right, Priya on a bus seat with her phone, giving a reassuring smile. A dotted highlighter-yellow line arcs between their two phones. Priya's phone screen shows a single tick in a rounded square. Warm, connected feeling. [Paste the style paragraph.]

### 7 · `step-7.png` — If it's a scam, Letterpal says so

> Same style and characters. Mdm Lim sits upright at her small dining table, holding her phone close to her chest with both hands, elbows bent and resting near her body, both hands relaxed and clearly drawn with five fingers each. She looks at the phone with a cautious, steady expression. Floating just in front of the phone is a large rounded shield shape in highlighter yellow with a simple bold tick. Behind the shield, a faded grey message bubble with a small fishing hook shape drifts away to the side. Calm and protected, not scary. [Paste the style paragraph.]

The first version had her holding the phone at arm's length, and the image tool kept drawing her arms wrong, so the pose changed to the one above (6 Dec 2026).

## Where they're used

Converted to 640 × 640 WebP in `web/landing/` (`step-1.webp` … `step-7.webp`, 438 KB in all). On a phone each tour step opens on its picture, which fades to the phone as you scroll on; on a laptop the picture sits above the step's caption.
