# Tues. — website prototype

A fake word-processor page that is the Tues. brand site: a dull dress-code memo where solid pink appears only through ordinary office actions.

- Drag to select: selection turns #FF008E and hidden lines appear in blank space; office words swap in place to the Tues Fight Club mix face.
- Ctrl/Cmd+A or Edit > Select All: the whole screen turns solid pink with the slogan.
- Font menu Office / Fight Club: Fight Club sets the document in the mix face, turns the desk pink and shows the Fight Club tie photos.
- Zoom to 400%: the period of the logo is made of the slogan. The magnifier button beside Zoom gives a lens over the page; over the period it shows the period up close.
- Click a tie row to mark it pink; hover a tie for a close-up of the weave.
- Section 4: the reply body is set in the Tues. experience face (word ligatures). Share saves the reply to Supabase (table `replies`, public read/insert via RLS) and links to `drafts.html?id=…` (a mail-client style Drafts view; `drafts.html` alone lists all replies). Offline it falls back to `drafts.html#m=…`. `share.html` only redirects old links.
- Office theme only: dragging into the blank end of page 2 locks the screen in pink; it types and scrolls by itself as soon as the drag is released; it types and scrolls by itself until the visitor types "all right man, lose the tie." and presses Enter.

Static site, no build step. Fonts in `fonts/` are licensed to their owners (Caslon 540, ZXX via the Tues mix and experience faces) and are used here for a class prototype only.
