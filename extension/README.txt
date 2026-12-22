LEAF 3.4.0  /  Chrome desktop

UPGRADE
If you entered a paid API key in Leaf 2, use Remove key in the old
dashboard before upgrading. Leaf 3 has no key field and never uses that key.
Back up the old folder, then copy the extracted files over the original
folder at the same path. Open chrome://extensions and click Reload on Leaf.
Refresh open articles. Keep the same extension ID to retain saved data.

NEW INSTALL
Extract into a permanent folder. Open chrome://extensions, enable Developer
mode, click Load unpacked and select the folder containing manifest.json.
Pin Leaf, select Test popup in its toolbar menu and click Test popup on the sample page.
If this works but hovering does not, enable Hover definitions and turn off Hold Alt.
Refresh the article and check site access under Manage extension.

READING
Select a single English word and press Alt + L, or pause over an English word on a regular website. Move onto the card to
listen, change language, or bookmark a meaning. Escape dismisses it.
The toolbar menu controls hover delay and optional Alt mode. Browser
internal pages, image text, PDF viewers and some web apps are unsupported.
An unknown word may produce no popup. Use the sample to test both senses
of bank. Each meaning can have a separate bookmark.

MEANING
Leaf examines nearby sentence text locally. It uses patterns for common
ambiguous words and scores dictionary senses using grammar and word overlap.
Possible meaning signals a weaker match. Any suggestion can be wrong,
especially for idioms, specialist terms and text split across page elements.
The dictionary is adapted from Princeton WordNet 3.0 via NLTK.
See WordNet-LICENSE.txt. Short explanations and example translations are
also included. Phonetic spellings are provided for selected headwords.

TRANSLATION
Malayalam is the initial selection. The selector remembers your preference.
There are 68 language choices plus Off. Offline translations cover only
selected meanings, mostly in Malayalam. For wider coverage, open Settings, then Enable online translation. The optional MyMemory service
receives the English definition and language pair when no local translation
is available. It does not receive the surrounding sentence. Translation
quality, language support and quotas vary. Off stops new translation requests.

AUDIO
Leaf looks for a known female English voice by name, preferring a local one.
If unavailable, choose a voice in Settings and click Test voice.
An online system voice may send the word to its speech provider.
Pronunciation depends on the voice and can be wrong for homographs.

MALAYALAM FALLBACK
Leaf includes 42,054 English word forms from the Olam English-Malayalam
dictionary, licensed under ODbL 1.0. See olam/NOTICE.txt and olam/ODbL.txt.
"Dictionary alternatives" are broad dictionary entries; they may represent
different senses. With online translation enabled Leaf attempts to translate
the chosen English definition. Results are cached locally. If a request
fails or the quota is reached, available alternatives remain visible.
"Open in Google Translate" opens the selected definition in that external
service when clicked; it never sends the original sentence.

WORDBOOK
Open the toolbar menu and choose Open wordbook. A random saved meaning
is featured each time. Show another switches to a different saved entry.
Search any saved word, translation, meaning, sentence or site. Click a row
to expand its details or remove the entry. A filled bookmark on the hover
card indicates that this exact meaning was saved.

New entries include the translation available at bookmark time and, by
default, a sentence excerpt and the website hostname. Use the gear icon to
change these settings. Older entries show the information already saved.
You can export and restore your words in Settings. Backups include saved
excerpts, translations and source hostnames. Keep them private.
Existing 3.1 bookmarks and backups remain readable. Schedules and ratings
are ignored and excluded from new exports.
