import pytest
from app.utils.ids import generate_prefixed_id, generate_uuid
from app.utils.text import chunk_text, clean_text, slugify


def test_generate_uuid():
    uid = generate_uuid()
    assert len(uid) == 36
    assert "-" in uid


def test_generate_prefixed_id():
    pid = generate_prefixed_id("prod")
    assert pid.startswith("prod_")
    assert len(pid) > 5


def test_slugify():
    assert slugify("Quantum Wireless Headphones 2.0!") == "quantum-wireless-headphones-20"


def test_clean_text():
    assert clean_text("  Extra   spaces  \n  here  ") == "Extra spaces here"


def test_chunk_text():
    sample = "word " * 120
    chunks = chunk_text(sample, chunk_size=50, overlap=10)
    assert len(chunks) > 1
