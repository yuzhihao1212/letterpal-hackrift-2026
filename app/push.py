"""Phone notifications (Web Push) for the senior: "Priya reminded you about a letter".

No push library. The message is encrypted for the one phone that asked for it (RFC 8291,
aes128gcm) and signed with our key (VAPID, RFC 8292), using `cryptography`, which google-auth
already brings. The phone's push service (Google's for Android Chrome, Apple's for iPhone, Mozilla's,
Microsoft's) only carries ciphertext. What it shows on a lock screen says who reminded her, never
anything from the letter.

The server sends only to those push services' own hosts: a phone's push address comes from the
browser, and a made-up one must not make this server post to anywhere else.
"""

import base64
import hashlib
import hmac
import json
import os
import struct
import time
from urllib.parse import urlsplit

import httpx
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

RECORD_SIZE = 4096
TTL_S = 24 * 3600  # a reminder nobody saw in a day is old news
# Hosts of the browsers' push services (exact, or ending in the dotted suffix).
PUSH_HOSTS = ("fcm.googleapis.com", "updates.push.services.mozilla.com")
PUSH_HOST_SUFFIXES = (".push.apple.com", ".notify.windows.com")


def b64u(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def unb64u(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def allowed_endpoint(url: str) -> bool:
    """https on a known push service, nothing else (no other host, port, or credentials)."""
    try:
        u = urlsplit(url)
    except ValueError:
        return False
    host = (u.hostname or "").lower()
    return (u.scheme == "https" and not u.username and not u.password and u.port in (None, 443)
            and (host in PUSH_HOSTS or host.endswith(PUSH_HOST_SUFFIXES)))


def _hkdf(salt: bytes, ikm: bytes, info: bytes, length: int) -> bytes:
    """HKDF-SHA256 (RFC 5869) for one block, which is all Web Push needs (at most 32 bytes)."""
    prk = hmac.new(salt, ikm, hashlib.sha256).digest()
    return hmac.new(prk, info + b"\x01", hashlib.sha256).digest()[:length]


def _raw_public(key: ec.EllipticCurvePrivateKey) -> bytes:
    return key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)


def encrypt(payload: bytes, p256dh: str, auth: str, *, salt: bytes | None = None,
            server_key: ec.EllipticCurvePrivateKey | None = None) -> bytes:
    """The aes128gcm body for one phone. `salt` and `server_key` are fresh each time; the tests
    pass the RFC's fixed ones to check the result byte for byte."""
    ua_public = unb64u(p256dh)
    auth_secret = unb64u(auth)
    # from_encoded_point checks the point is on P-256 (RFC 8291 section 7 requires it).
    ua_key = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), ua_public)
    as_key = server_key or ec.generate_private_key(ec.SECP256R1())
    as_public = _raw_public(as_key)
    ecdh_secret = as_key.exchange(ec.ECDH(), ua_key)
    ikm = _hkdf(auth_secret, ecdh_secret, b"WebPush: info\x00" + ua_public + as_public, 32)
    salt = salt or os.urandom(16)
    cek = _hkdf(salt, ikm, b"Content-Encoding: aes128gcm\x00", 16)
    nonce = _hkdf(salt, ikm, b"Content-Encoding: nonce\x00", 12)
    ciphertext = AESGCM(cek).encrypt(nonce, payload + b"\x02", None)  # 0x02: the last (only) record
    return salt + struct.pack("!IB", RECORD_SIZE, len(as_public)) + as_public + ciphertext


def private_key(raw_b64u: str) -> ec.EllipticCurvePrivateKey:
    """Our VAPID key from VAPID_PRIVATE_KEY: the 32-byte P-256 secret, base64url."""
    return ec.derive_private_key(int.from_bytes(unb64u(raw_b64u), "big"), ec.SECP256R1())


def public_key(raw_b64u: str) -> str:
    """What the browser needs to subscribe (applicationServerKey), base64url."""
    return b64u(_raw_public(private_key(raw_b64u)))


def new_private_key() -> str:
    """A fresh VAPID key, for scripts/deploy.sh to store as a secret once."""
    return b64u(ec.generate_private_key(ec.SECP256R1()).private_numbers().private_value.to_bytes(32, "big"))


def vapid_auth(endpoint: str, raw_b64u: str, subject: str, now: float | None = None) -> str:
    """The Authorization header: a 12-hour ES256 token for the push service's origin."""
    u = urlsplit(endpoint)
    head = b64u(json.dumps({"typ": "JWT", "alg": "ES256"}, separators=(",", ":")).encode())
    claims = {"aud": f"{u.scheme}://{u.netloc}", "exp": int((now or time.time()) + 12 * 3600), "sub": subject}
    body = b64u(json.dumps(claims, separators=(",", ":")).encode())
    r, s = decode_dss_signature(private_key(raw_b64u).sign(f"{head}.{body}".encode(), ec.ECDSA(hashes.SHA256())))
    token = f"{head}.{body}.{b64u(r.to_bytes(32, 'big') + s.to_bytes(32, 'big'))}"
    return f"vapid t={token}, k={public_key(raw_b64u)}"


def send(sub: dict, message: dict, raw_b64u: str, subject: str, timeout_s: float = 5.0) -> int:
    """POST one encrypted message; returns the push service's status (201 sent; 404 or 410 means
    that phone turned reminders off or is gone, so the caller forgets it). 0 if it couldn't be reached."""
    if not allowed_endpoint(sub["endpoint"]):
        return 0
    body = encrypt(json.dumps(message, ensure_ascii=False).encode(), sub["p256dh"], sub["auth"])
    try:
        r = httpx.post(sub["endpoint"], content=body, timeout=timeout_s, follow_redirects=False, headers={
            "Authorization": vapid_auth(sub["endpoint"], raw_b64u, subject),
            "Content-Encoding": "aes128gcm",
            "Content-Type": "application/octet-stream",
            "TTL": str(TTL_S),
            "Urgency": "high",
        })
    except httpx.HTTPError:
        return 0
    return r.status_code
