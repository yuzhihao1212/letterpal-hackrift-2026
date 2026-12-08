"""Phone reminders (Web Push): the encryption matches RFC 8291's own example byte for byte, the
VAPID token verifies, only real push services are posted to, and Remind notifies the senior's
phones at most once per step per 10 minutes. Runs on both stores; nothing leaves the machine
(push.send is replaced)."""

import json

import pytest
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import encode_dss_signature

import app.main as main
from app import push
from app.push import _raw_public, b64u, encrypt, private_key, unb64u
from tests.test_access import as_key, setup_family
from tests.test_api import client  # noqa: F401  (a fixture)

KEY = push.new_private_key()
PHONE = ec.generate_private_key(ec.SECP256R1())
SUB = {"endpoint": "https://fcm.googleapis.com/fcm/send/abc123",
       "keys": {"p256dh": b64u(_raw_public(PHONE)), "auth": b64u(b"0123456789abcdef")}}


def test_the_encryption_matches_rfc_8291_appendix_a():
    as_key_ = private_key("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw")
    out = encrypt(unb64u("V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24"),
                  "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
                  "BTBZMqHH6r4Tts7J_aSIgg", salt=unb64u("DGv6ra1nlYgDCS1FRnbzlw"), server_key=as_key_)
    assert b64u(out[:86]) == ("DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27ml"
                              "mlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8")
    assert b64u(out[86:]) == "8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ"


def test_the_vapid_token_is_signed_by_our_key_for_the_push_services_origin():
    header = push.vapid_auth("https://fcm.googleapis.com/fcm/send/abc", KEY, "https://letterpal.example", now=1000)
    token, k = header.removeprefix("vapid t=").split(", k=")
    head, body, sig = token.split(".")
    assert k == push.public_key(KEY)
    claims = json.loads(unb64u(body))
    assert claims == {"aud": "https://fcm.googleapis.com", "exp": 1000 + 12 * 3600, "sub": "https://letterpal.example"}
    raw = unb64u(sig)
    der = encode_dss_signature(int.from_bytes(raw[:32], "big"), int.from_bytes(raw[32:], "big"))
    private_key(KEY).public_key().verify(der, f"{head}.{body}".encode(), ec.ECDSA(hashes.SHA256()))  # raises if wrong


@pytest.mark.parametrize("url,ok", [
    ("https://fcm.googleapis.com/fcm/send/x", True),
    ("https://web.push.apple.com/QGx", True),
    ("https://updates.push.services.mozilla.com/wpush/v2/x", True),
    ("https://wns2-sg2p.notify.windows.com/w/?token=x", True),
    ("http://fcm.googleapis.com/fcm/send/x", False),  # not https
    ("https://fcm.googleapis.com:8443/x", False),
    ("https://evil.example/fcm.googleapis.com", False),
    ("https://fcm.googleapis.com.evil.example/x", False),
    ("https://user:pw@fcm.googleapis.com/x", False),
    ("https://push.apple.com.evil.example/x", False),
    ("https://169.254.169.254/computeMetadata/v1/", False),  # the cloud's metadata server
    ("not a url", False),
])
def test_only_a_real_push_service_is_ever_posted_to(url, ok):
    assert push.allowed_endpoint(url) is ok


class Sent(list):
    """What push.send was asked to send; `status` is what the push service answers."""
    status = 201


@pytest.fixture
def sent(client, monkeypatch):  # noqa: F811
    monkeypatch.setenv("VAPID_PRIVATE_KEY", KEY)
    out = Sent()

    def fake_send(sub, message, key, subject):
        out.append((sub["endpoint"], message, subject))
        return out.status

    monkeypatch.setattr(push, "send", fake_send)
    return out


def test_without_a_key_phone_reminders_are_off(client, monkeypatch):  # noqa: F811
    monkeypatch.delenv("VAPID_PRIVATE_KEY", raising=False)
    assert client.get("/api/push/key").status_code == 404
    hid, lid, tid, _, priya = setup_family(client)
    assert client.put(f"/api/households/{hid}/push", json=SUB).json()["test"] == "off"
    as_key(client, priya["code"])
    assert client.patch(f"/api/tasks/{tid}", json={"remind": True}).json()["push"] == "off"


def test_only_the_senior_adds_her_phone_and_only_a_push_address(client, sent):  # noqa: F811
    assert client.get("/api/push/key").json()["key"] == push.public_key(KEY)
    hid, lid, tid, _, priya = setup_family(client)
    bad = {**SUB, "endpoint": "https://evil.example/x"}
    assert client.put(f"/api/households/{hid}/push", json=bad).status_code == 422
    off_curve = {**SUB, "keys": {**SUB["keys"], "p256dh": b64u(b"\x04" + bytes(64))}}
    assert client.put(f"/api/households/{hid}/push", json=off_curve).status_code == 422
    as_key(client, priya["code"])
    assert client.put(f"/api/households/{priya['code']}/push", json=SUB).status_code == 403
    as_key(client, hid)
    assert client.put(f"/api/households/{hid}/push", json=SUB).status_code == 200
    seen = client.get(f"/api/households/{hid}").json()
    assert "push" not in seen and SUB["endpoint"] not in json.dumps(seen)  # never shown, not even to her


def test_turning_on_sends_one_test_in_her_language(client, sent):  # noqa: F811
    hid, *_ = setup_family(client)
    out = client.put(f"/api/households/{hid}/push", json={**SUB, "lang": "zh"}).json()
    assert out["test"] == "sent" and len(sent) == 1
    endpoint, message, _ = sent[0]
    assert endpoint == SUB["endpoint"] and message["body"] == main.TEST_PUSH["zh"]
    assert message["url"] == f"/?h={hid}&v=family"
    assert client.put(f"/api/households/{hid}/push", json={**SUB, "lang": "xx"}).status_code == 422


def test_a_failed_test_still_keeps_the_phone(client, sent):  # noqa: F811
    hid, *_ = setup_family(client)
    sent.status = 0  # the push service couldn't be reached
    out = client.put(f"/api/households/{hid}/push", json=SUB).json()
    assert out["test"] == "failed" and out["id"] in main._store.list_push(hid)


def test_remind_notifies_her_phone_once_per_ten_minutes(client, sent):  # noqa: F811
    hid, lid, tid, _, priya = setup_family(client)
    client.put(f"/api/households/{hid}/push", json=SUB)
    sent.clear()  # the test notification
    as_key(client, priya["code"])
    first = client.patch(f"/api/tasks/{tid}", json={"remind": True}).json()
    assert first["push"] == "sent" and len(sent) == 1
    endpoint, message, subject = sent[0]
    assert endpoint == SUB["endpoint"] and subject == "https://testserver"
    assert "Priya" in message["body"] and message["url"] == f"/?h={hid}&v=family"
    assert "HDB" not in json.dumps(message, ensure_ascii=False) and "$" not in message["body"]  # nothing from the letter
    assert client.patch(f"/api/tasks/{tid}", json={"remind": True}).json()["push"] == "recent"
    assert len(sent) == 1


def test_a_phone_that_turned_reminders_off_is_forgotten(client, sent):  # noqa: F811
    hid, lid, tid, _, priya = setup_family(client)
    client.put(f"/api/households/{hid}/push", json=SUB)
    sent.status = 410  # (the test went out before this)
    as_key(client, priya["code"])
    assert client.patch(f"/api/tasks/{tid}", json={"remind": True}).json()["push"] == "failed"
    assert main._store.list_push(hid) == {}


def test_she_turns_reminders_off_and_keeps_at_most_five_phones(client, sent):  # noqa: F811
    hid, *_ = setup_family(client)
    ids = [client.put(f"/api/households/{hid}/push", json={**SUB, "endpoint": f"{SUB['endpoint']}{i}"}).json()["id"] for i in range(7)]
    assert set(main._store.list_push(hid)) == set(ids[-5:])
    assert client.delete(f"/api/households/{hid}/push/{ids[-1]}").status_code == 204
    assert ids[-1] not in main._store.list_push(hid)


def test_the_message_decrypts_on_the_phone():
    """The other side, as a browser would do it, so a real phone can read what we send."""
    body = encrypt(b'{"body":"hi"}', SUB["keys"]["p256dh"], SUB["keys"]["auth"])
    salt, rs, idlen = body[:16], int.from_bytes(body[16:20], "big"), body[20]
    as_public = body[21:21 + idlen]
    shared = PHONE.exchange(ec.ECDH(), ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), as_public))
    ikm = push._hkdf(b"0123456789abcdef", shared, b"WebPush: info\x00" + _raw_public(PHONE) + as_public, 32)
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    plain = AESGCM(push._hkdf(salt, ikm, b"Content-Encoding: aes128gcm\x00", 16)).decrypt(
        push._hkdf(salt, ikm, b"Content-Encoding: nonce\x00", 12), body[21 + idlen:], None)
    assert rs == 4096 and plain == b'{"body":"hi"}\x02'
