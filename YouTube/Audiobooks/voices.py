"""
Kokoro TTS voice registry for *The Distance Between Summers* by Walusimbi Leon.

Kokoro voice prefix convention:
  - 'a*' = American English  -> KPipeline(lang_code='a')
  - 'b*' = British English   -> KPipeline(lang_code='b')
  - '*f_' = Female voice
  - '*m_' = Male voice

Primary / flagship voices are reserved for the narrator and main cast.
Secondary voices are assigned to supporting / minor characters.
"""

from dataclasses import dataclass
from typing import Dict


@dataclass(frozen=True)
class VoiceProfile:
    speaker: str
    display_name: str
    gender: str          # "female" | "male"
    role_tier: str       # "primary" | "secondary"
    voice_id: str        # Kokoro voice ID
    speed: float         # Speech rate multiplier (1.0 = default)
    notes: str

    @property
    def lang_code(self) -> str:
        """Return Kokoro KPipeline lang_code derived from voice prefix ('a' or 'b')."""
        return "b" if self.voice_id.startswith("b") else "a"


# ---------------------------------------------------------------------------
# Primary Cast & Speaking Supporting Roles (matches [TAG] headers in parts/*.txt)
# ---------------------------------------------------------------------------
CHARACTER_PROFILES: Dict[str, VoiceProfile] = {
    # --- Main Characters & Narrator (Primary High-Quality Kokoro Voices) ---
    "NARRATOR": VoiceProfile(
        speaker="NARRATOR",
        display_name="Narrator",
        gender="male",
        role_tier="primary",
        voice_id="bm_george",
        speed=0.97,
        notes="British male flagship voice — calm, warm literary third-person storyteller",
    ),
    "NOAH": VoiceProfile(
        speaker="NOAH",
        display_name="Noah Bennett",
        gender="male",
        role_tier="primary",
        voice_id="am_michael",
        speed=1.00,
        notes="American male flagship voice — reflective Boston photographer in his twenties",
    ),
    "SOPHIE": VoiceProfile(
        speaker="SOPHIE",
        display_name="Sophie Leitner",
        gender="female",
        role_tier="primary",
        voice_id="af_heart",
        speed=1.02,
        notes="American female flagship voice — expressive, lively conservatory soprano",
    ),
    "KLARA": VoiceProfile(
        speaker="KLARA",
        display_name="Klara Weiss",
        gender="female",
        role_tier="primary",
        voice_id="bf_emma",
        speed=0.99,
        notes="British female flagship voice — composed, articulate architecture student",
    ),
    "MAYA": VoiceProfile(
        speaker="MAYA",
        display_name="Maya Bennett",
        gender="female",
        role_tier="primary",
        voice_id="af_bella",
        speed=1.02,
        notes="American female flagship voice — sharp, affectionate younger sister in Boston",
    ),
    "MARTIN_WEISS": VoiceProfile(
        speaker="MARTIN_WEISS",
        display_name="Martin Weiss",
        gender="male",
        role_tier="primary",
        voice_id="am_fenrir",
        speed=0.95,
        notes="American male flagship voice — deep, measured tone for Klara's father",
    ),
    "CLAIRE": VoiceProfile(
        speaker="CLAIRE",
        display_name="Claire",
        gender="female",
        role_tier="primary",
        voice_id="af_nicole",
        speed=0.98,
        notes="American female flagship voice — understated Boston ex-partner",
    ),

    # --- Minor / Supporting Speaking Characters (Secondary Kokoro Voices) ---
    "LAUNDRY_WOMAN": VoiceProfile(
        speaker="LAUNDRY_WOMAN",
        display_name="Brigittenau Laundromat Owner",
        gender="female",
        role_tier="secondary",
        voice_id="bf_alice",
        speed=0.98,
        notes="British female secondary voice — warm local shopkeeper in Brigittenau (Ch. 5)",
    ),
    "PROFESSOR_LINDNER": VoiceProfile(
        speaker="PROFESSOR_LINDNER",
        display_name="Professor Lindner",
        gender="male",
        role_tier="secondary",
        voice_id="bm_lewis",
        speed=0.98,
        notes="British male secondary voice — crisp, unsentimental architecture critic (Ch. 5)",
    ),
    "FRAU_GRUBER": VoiceProfile(
        speaker="FRAU_GRUBER",
        display_name="Frau Gruber",
        gender="female",
        role_tier="secondary",
        voice_id="bf_isabella",
        speed=0.96,
        notes="British female secondary voice — exacting conservatory vocal professor (Ch. 7, 15)",
    ),
    "HERR_MOSER": VoiceProfile(
        speaker="HERR_MOSER",
        display_name="Herr Moser",
        gender="male",
        role_tier="secondary",
        voice_id="am_santa",
        speed=0.93,
        notes="American male secondary voice — warm 74-year-old Hallstatt hiker (Ch. 12)",
    ),
    "HERR_NOVAK": VoiceProfile(
        speaker="HERR_NOVAK",
        display_name="Herr Novak",
        gender="male",
        role_tier="secondary",
        voice_id="bm_daniel",
        speed=0.92,
        notes="British male secondary voice — gentle 82-year-old retired railwayman (Ch. 20)",
    ),
    "HERR_GRUBER": VoiceProfile(
        speaker="HERR_GRUBER",
        display_name="Herr Gruber",
        gender="male",
        role_tier="secondary",
        voice_id="am_onyx",
        speed=0.96,
        notes="American male secondary voice — deep, gruffly kind Cafe Morgenrot owner (Ch. 24)",
    ),
}

# Flat lookup dictionary: speaker tag -> Kokoro voice ID
CHARACTER_VOICES: Dict[str, str] = {
    tag: profile.voice_id for tag, profile in CHARACTER_PROFILES.items()
}

# Non-speaking mentioned characters assigned unique secondary voices for completeness
EXTENDED_MENTIONED_CHARACTERS: Dict[str, VoiceProfile] = {
    "FRAU_KRENN": VoiceProfile(
        speaker="FRAU_KRENN",
        display_name="Frau Krenn",
        gender="female",
        role_tier="secondary",
        voice_id="bf_lily",
        speed=0.98,
        notes="Noah's Viennese subletter (mentioned)",
    ),
    "AUNT_ASTRID": VoiceProfile(
        speaker="AUNT_ASTRID",
        display_name="Aunt Astrid",
        gender="female",
        role_tier="secondary",
        voice_id="af_aoede",
        speed=0.97,
        notes="Klara's aunt in Hallstatt (mentioned)",
    ),
    "HANNAH_WEISS": VoiceProfile(
        speaker="HANNAH_WEISS",
        display_name="Hannah Weiss",
        gender="female",
        role_tier="secondary",
        voice_id="af_sarah",
        speed=1.01,
        notes="Klara's younger sister (mentioned)",
    ),
    "AGNES_WEISS": VoiceProfile(
        speaker="AGNES_WEISS",
        display_name="Agnes Weiss",
        gender="female",
        role_tier="secondary",
        voice_id="af_kore",
        speed=0.96,
        notes="Klara's late mother (mentioned)",
    ),
    "LUKAS": VoiceProfile(
        speaker="LUKAS",
        display_name="Lukas",
        gender="male",
        role_tier="secondary",
        voice_id="am_liam",
        speed=1.00,
        notes="Young barista at Cafe Morgenrot (mentioned)",
    ),
    "DR_HALMER": VoiceProfile(
        speaker="DR_HALMER",
        display_name="Dr. Halmer",
        gender="male",
        role_tier="secondary",
        voice_id="bm_fable",
        speed=0.97,
        notes="Civil engineering board official (mentioned)",
    ),
    "DAVID_BENNETT": VoiceProfile(
        speaker="DAVID_BENNETT",
        display_name="Noah's Father",
        gender="male",
        role_tier="secondary",
        voice_id="am_adam",
        speed=0.96,
        notes="Hospital maintenance engineer in Worcester (mentioned)",
    ),
}

# Reference pools from Kokoro TTS for easy swapping if desired
PRIMARY_VOICES = {
    "female": ["af_heart", "af_bella", "af_nicole", "bf_emma"],
    "male": ["am_michael", "am_fenrir", "bm_george"],
}

SECONDARY_VOICES = {
    "female": [
        "af_aoede", "af_kore", "af_sarah", "af_alloy", "af_nova",
        "af_sky", "af_jessica", "af_river", "bf_alice", "bf_isabella", "bf_lily",
    ],
    "male": [
        "am_adam", "am_liam", "am_onyx", "am_eric", "am_echo",
        "am_puck", "am_santa", "bm_daniel", "bm_fable", "bm_lewis",
    ],
}


def get_voice_profile(speaker_tag: str) -> VoiceProfile:
    """Return the VoiceProfile for a speaker tag, falling back to NARRATOR."""
    normalized = speaker_tag.strip().upper()
    if normalized in CHARACTER_PROFILES:
        return CHARACTER_PROFILES[normalized]
    if normalized in EXTENDED_MENTIONED_CHARACTERS:
        return EXTENDED_MENTIONED_CHARACTERS[normalized]
    return CHARACTER_PROFILES["NARRATOR"]


def get_lang_code(voice_id: str) -> str:
    """Derive Kokoro pipeline language code ('a' American / 'b' British) from voice ID."""
    return "b" if voice_id.startswith("b") else "a"
