"""A person's face photo on the family list: a small JPEG, kept with their name.

The phone shrinks the photo before sending it (about 160 px, a few KB), so the server only checks
it and strips what a JPEG can carry besides the picture. EXIF can hold where and when the photo was
taken (a home's GPS position), so every APPn segment except APP0 (JFIF) and every comment goes.
No image library: the walk below reads only the segment headers, never decodes the picture.
"""

MAX_BYTES = 16 * 1024  # a 160 px JPEG at the phone's quality is about 5-10 KB

_STANDALONE = {0x01, *range(0xD0, 0xD8)}  # markers with no length field (TEM, RST0-7)
_DROP = {*range(0xE1, 0xF0), 0xFE}  # APP1-APP15 (EXIF, XMP, ICC, maker data) and COM


def clean_jpeg(data: bytes) -> bytes | None:
    """The JPEG without its metadata segments, or None if this isn't a well-formed JPEG."""
    if len(data) < 4 or data[:2] != b"\xff\xd8" or data[-2:] != b"\xff\xd9":
        return None
    out = bytearray(b"\xff\xd8")
    i = 2
    while i < len(data):
        if data[i] != 0xFF:
            return None
        while i + 1 < len(data) and data[i + 1] == 0xFF:  # fill bytes before a marker
            i += 1
        if i + 1 >= len(data):
            return None
        marker = data[i + 1]
        if marker == 0xDA:  # start of scan: the picture itself, to the end
            out += data[i:]
            return bytes(out)
        if marker in _STANDALONE:
            out += data[i:i + 2]
            i += 2
            continue
        if marker == 0xD9:  # end of image before any picture
            return None
        if i + 4 > len(data):
            return None
        length = int.from_bytes(data[i + 2:i + 4], "big")
        end = i + 2 + length
        if length < 2 or end > len(data):
            return None
        if marker not in _DROP:
            out += data[i:end]
        i = end
    return None
