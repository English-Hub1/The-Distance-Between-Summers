#!/usr/bin/env python3
"""Generate Part 2 of The Distance Between Summers Audiobook using Kokoro TTS."""

import sys
from generate_audiobook import main

if __name__ == "__main__":
    sys.exit(main(["--part", "2", *sys.argv[1:]]))
