"""Face photos on the family list: only a small JPEG, with its metadata gone, set by the senior
for anyone or by a helper for themself. Runs on both stores, like the access tests."""

import app.main as main
from app.photos import MAX_BYTES, clean_jpeg
from app.store import FirestoreStore
from tests.fake_firestore import FakeFirestore
from tests.test_access import as_key
from tests.test_api import client  # noqa: F401  (a fixture)


def seg(marker: int, body: bytes) -> bytes:
    return bytes([0xFF, marker]) + (len(body) + 2).to_bytes(2, "big") + body


APP0 = seg(0xE0, b"JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00")
EXIF = seg(0xE1, b"Exif\x00\x00GPS 1.3521N 103.8198E")
COMMENT = seg(0xFE, b"taken at home")
DQT = seg(0xDB, b"\x00" + bytes(64))
SCAN = seg(0xDA, b"\x01\x01\x00\x00\x3f\x00") + b"\x12\x34\xff\x00\x56" + b"\xff\xd9"
JPEG = b"\xff\xd8" + APP0 + EXIF + COMMENT + DQT + SCAN


def test_the_metadata_goes_and_the_picture_stays():
    clean = clean_jpeg(JPEG)
    assert clean == b"\xff\xd8" + APP0 + DQT + SCAN
    assert b"GPS" not in clean and b"home" not in clean


def test_anything_but_a_whole_jpeg_is_refused():
    assert clean_jpeg(b"\x89PNG\r\n\x1a\n" + bytes(20)) is None
    assert clean_jpeg(JPEG[:-2]) is None  # cut short
    assert clean_jpeg(b"\xff\xd8" + b"\xff\xe0\xff\xff" + b"\xff\xd9") is None  # a length past the end
    assert clean_jpeg(b"\xff\xd8\xff\xd9") is None  # no picture
    assert clean_jpeg(b"\xff\xd8" + APP0 + b"junk" + SCAN) is None  # not a marker where one belongs


def family(c):
    hid = c.post("/api/households").json()["id"]
    priya = c.post(f"/api/households/{hid}/members", json={"name": "Priya"}).json()
    tan = c.post(f"/api/households/{hid}/members", json={"name": "Mdm Tan"}).json()
    return hid, priya, tan


def put_photo(c, hid, mid, data=JPEG, mime="image/jpeg"):
    return c.put(f"/api/households/{hid}/members/{mid}/photo", files={"file": ("me.jpg", data, mime)})


def photos_seen(c, key):
    return {m["name"]: m["photo"] for m in c.get(f"/api/households/{key}").json()["members"]}


def test_the_senior_sets_a_photo_everyone_sees_without_its_metadata(client):
    hid, priya, _ = family(client)
    assert put_photo(client, hid, priya["id"]).status_code == 204
    photo = photos_seen(client, hid)["Priya"]
    assert photo.startswith("data:image/jpeg;base64,")
    assert b"GPS" not in __import__("base64").b64decode(photo.split(",", 1)[1])
    as_key(client, priya["code"])
    assert photos_seen(client, priya["code"]) == {"Priya": photo, "Mdm Tan": None}


def test_a_helper_changes_only_their_own_photo(client):
    hid, priya, tan = family(client)
    as_key(client, priya["code"])
    assert put_photo(client, priya["code"], priya["id"]).status_code == 204
    assert put_photo(client, priya["code"], tan["id"]).status_code == 403
    assert client.delete(f"/api/households/{priya['code']}/members/{tan['id']}/photo").status_code == 403
    assert client.delete(f"/api/households/{priya['code']}/members/{priya['id']}/photo").status_code == 204
    assert photos_seen(client, priya["code"]) == {"Priya": None, "Mdm Tan": None}


def test_too_big_not_a_jpeg_or_not_in_the_family_is_refused(client):
    hid, priya, _ = family(client)
    big = b"\xff\xd8" + seg(0xE0, b"J") + b"\xff\xda" + bytes(MAX_BYTES) + b"\xff\xd9"
    assert put_photo(client, hid, priya["id"], big).status_code == 413
    assert put_photo(client, hid, priya["id"], b"\x89PNG\r\n\x1a\n" + bytes(20), "image/png").status_code == 415
    assert put_photo(client, hid, "nobody").status_code == 404
    other = client.post("/api/households").json()["id"]
    assert put_photo(client, other, priya["id"]).status_code == 404  # someone else's family
    assert photos_seen(client, hid)["Priya"] is None


def test_a_removed_helper_keeps_no_photo_and_cannot_set_one(client):
    hid, priya, _ = family(client)
    put_photo(client, hid, priya["id"])
    client.delete(f"/api/households/{hid}/members/{priya['id']}")
    assert put_photo(client, hid, priya["id"]).status_code == 404
    as_key(client, priya["code"])
    assert put_photo(client, priya["code"], priya["id"]).status_code == 404


def test_firestore_never_makes_half_a_member_for_a_photo():
    store = FirestoreStore(FakeFirestore())
    hid = store.create_household()
    m = store.add_member(hid, "Priya")
    store.remove_member(hid, m["id"])
    assert store.set_member_photo(hid, m["id"], "abc") is False
    assert store.set_member_photo(hid, "nobody", "abc") is False
    store._forget(hid)
    assert store._doc(hid)["members"] == {}  # the raw document: no member left holding only a photo
    m2 = store.add_member(hid, "Mdm Tan")
    assert store.set_member_photo(hid, m2["id"], "abc") is True
    assert store.list_members(hid)[0]["photo"] == "abc"
    assert store.set_member_photo(hid, m2["id"], None) is True
    assert "photo" not in store.list_members(hid)[0]


def test_the_senior_sets_her_own_photo_and_helpers_see_it(client):
    hid, priya, _ = family(client)
    client.patch(f"/api/households/{hid}", json={"senior_name": "Ah Ma"})
    assert client.get(f"/api/households/{hid}").json()["senior_photo"] is None
    assert client.put(f"/api/households/{hid}/photo", files={"file": ("me.jpg", JPEG, "image/jpeg")}).status_code == 204
    photo = client.get(f"/api/households/{hid}").json()["senior_photo"]
    assert photo.startswith("data:image/jpeg;base64,")
    assert b"GPS" not in __import__("base64").b64decode(photo.split(",", 1)[1])
    assert client.put(f"/api/households/{hid}/photo", files={"file": ("x.png", b"\x89PNG\r\n\x1a\n", "image/png")}).status_code == 415
    as_key(client, priya["code"])
    assert client.get(f"/api/households/{priya['code']}").json()["senior_photo"] == photo
    # Only her own link changes it: a helper can't put up or take down the senior's face.
    assert client.put(f"/api/households/{priya['code']}/photo", files={"file": ("me.jpg", JPEG, "image/jpeg")}).status_code == 403
    assert client.delete(f"/api/households/{priya['code']}/photo").status_code == 403
    as_key(client, hid)
    assert client.delete(f"/api/households/{hid}/photo").status_code == 204
    assert client.get(f"/api/households/{hid}").json()["senior_photo"] is None


def test_firestore_keeps_and_drops_the_senior_photo():
    store = FirestoreStore(FakeFirestore())
    hid = store.create_household()
    store.set_senior_photo(hid, "abc")
    store._forget(hid)
    assert store.get_household(hid)["senior_photo"] == "abc"
    store.set_senior_photo(hid, None)
    store._forget(hid)
    assert "senior_photo" not in store._doc(hid)
