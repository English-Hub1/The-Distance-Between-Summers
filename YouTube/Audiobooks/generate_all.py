#!/usr/bin/env python3
"""Sequentially generate all 4 parts of The Distance Between Summers Audiobook."""

import sys
from generate_audiobook import main

if __name__ == "__main__":
    sys.exit(main(["--part", "all", *sys.argv[1:]]))
