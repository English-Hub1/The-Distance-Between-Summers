# The Distance Between Summers

**A Novel by Walusimbi Leon**

*The Distance Between Summers* is a 53,467-word literary novel spanning six acts and 27 chapters across a rain-washed European summer in Vienna and Hallstatt. This repository houses the complete interactive web manuscript reader, full literary text, multi-voice Kokoro TTS audiobook production pipeline, cover artwork, synchronized YouTube caption workflows, and upload metadata.

---

## About the Book

When American photographer **Noah Bennett** steps off the train at Vienna's Hauptbahnhof into a sudden summer downpour, he expects six quiet weeks documenting the city's surviving and vanished neighborhood cinemas for a research fellowship. Instead, beneath the station canopy, he meets **Klara Weiss**, a sharp-eyed architecture student holding out half of a bright yellow umbrella—and through her, **Sophie Lindner**, a vibrant conservatory vocalist whose laughter fills every room she enters.

Across Viennese courtyards, corner bakeries, late-night studio critiques, and an alpine retreat beside the misty waters of Hallstatt, the three form an effortless summer rhythm. Yet beneath shared coffee tables and unspoken rules lies a long-kept secret from sixteen—one that surfaces when an unsent letter, a quiet afternoon outside the Apollo-Theater, and a handful of silver-fiber test prints force everyone to confront what loyalty, honesty, and love truly ask before August ends.

### Novel & Audiobook Structure

The audiobook edition is produced in four full-length parts with distinct character voices (`YouTube/Audiobooks/parts/`):

- **Part 1:** *Part I: The City of Almosts* (Chapters 1–5) & *Part II: Things We Don't Say* (Chapter 6)
- **Part 2:** Chapters 7–10 (*Vienna Summer & The Night Train North*) & *Part III: The Architecture of Water* (Chapters 11–12)
- **Part 3:** Chapters 13–14 (*Rain on the Boathouse Roof & Return to Asphalt*), *Part IV: The Shape of a Secret* (Chapters 15–18), & *Part V: After the Storm* (Chapters 19–20)
- **Part 4:** Chapters 21–22 (*Measurements of Space & The Long Way Home*) & *Part VI: What Love Asks* (Chapters 23–27)

### Content Suitability

- **Adults Only (18+)?** No. *The Distance Between Summers* contains no explicit sexual scenes, no nudity, and no graphic violence—making it suitable for general teen and adult readers and listeners (13+).

---

## Repository Overview

- **`src/` & `manuscript.txt`** — Interactive React/Vite web reader for the full novel.
- **`YouTube/Audiobooks/`** — Multi-voice Kokoro TTS generator (`generate_audiobook.py`, `voices.py`), cover artwork (`Photoes/`), tagged scripts (`parts/`), and word-level subtitle generator (`generate_subtitles.py`).
- **`YouTube/YouTube metadata.txt`** — Ready-to-use YouTube titles, part summaries, author credits, and content advisories for Parts 1–4.
- **`.github/workflows/`** — Automated GitHub Actions pipelines for generating audiobook MP3s (`audiobook-generation.yml`), static YouTube videos (`audiobook-video-generation.yml`), and centered live read-along text-overlay videos (`audiobook-video-text-overlay.yml`) published to GitHub Releases.

---

## About the Author

Walusimbi Leon is a computer enthusiast, software developer, and self-publishing author who founded SGSS. Originally established as a self-help entity for spiritual growth, SGSS now serves as the parent holding banner governing Discord games, web and mobile applications, and entertainment media—including books, audiobooks, and songs—all developed under the SGSS banner.

Walusimbi's work focuses on pushing modern software to deliver hundreds of thousands of daily entertaining and engaging daily digital experiences across the globe. He has self-published 10+ books across multiple genres—including public domain works available for free online reading and PDF download alongside his Amazon Kindle releases—and has built and deployed 10+ open-source web and mobile apps and games hosted on GitHub.

**WALUSIMBI LEON**  
Author · Developer · Creator · Founder — SGSS  
Kampala, Uganda

- **Amazon Author Page:** https://www.amazon.com/author/walusimbileon
- **GitHub:** https://github.com/Walusimbi-Leon
- **LinkedIn:** https://www.linkedin.com/in/walusimbi-leon-756bb9419
- **Donate to SGSS:** https://donate-to-sgss.pages.dev/
- **Subscribe to my YouTube Channel:** http://www.youtube.com/@sgss-1
