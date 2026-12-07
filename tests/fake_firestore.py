"""A small in-memory stand-in for the parts of google.cloud.firestore that FirestoreStore uses.

It copies data in and out, as Firestore does, and applies field-path updates (with backtick
quoting) the way Firestore documents them. The emulator test in test_store.py checks the
real thing when FIRESTORE_EMULATOR_HOST is set.
"""

import copy

from google.api_core.exceptions import FailedPrecondition, NotFound
from google.cloud.firestore import DELETE_FIELD


def split_path(path: str) -> list[str]:
    parts, cur, i, quoted = [], "", 0, False
    while i < len(path):
        ch = path[i]
        if quoted:
            if ch == "\\":
                cur += path[i + 1]
                i += 1
            elif ch == "`":
                quoted = False
            else:
                cur += ch
        elif ch == "`":
            quoted = True
        elif ch == ".":
            parts.append(cur)
            cur = ""
        else:
            cur += ch
        i += 1
    parts.append(cur)
    return parts


class Snapshot:
    def __init__(self, data, update_time=None):
        self._data = data
        self.update_time = update_time  # changes on every write to the document, as in Firestore

    @property
    def exists(self):
        return self._data is not None

    def to_dict(self):
        return copy.deepcopy(self._data)


class DocRef:
    def __init__(self, db, coll, doc_id):
        self.db, self.coll, self.id = db, coll, doc_id

    @property
    def _key(self):
        return (self.coll, self.id)

    def _touch(self):
        self.db.clock += 1
        self.db.updated[self._key] = self.db.clock

    def get(self):
        self.db.reads += 1
        return Snapshot(copy.deepcopy(self.db.data.get(self.coll, {}).get(self.id)), self.db.updated.get(self._key))

    def set(self, data):
        self.db.data.setdefault(self.coll, {})[self.id] = copy.deepcopy(data)
        self._touch()

    def check(self, option=None):
        """What Firestore checks before applying an update: the document exists, and it hasn't
        changed since `last_update_time` when that precondition is given."""
        if self.db.data.get(self.coll, {}).get(self.id) is None:
            raise NotFound(f"{self.coll}/{self.id}")
        if option is not None and self.db.updated.get(self._key) != option.last_update_time:
            raise FailedPrecondition(f"{self.coll}/{self.id} changed since it was read")

    def update(self, fields, option=None):
        self.check(option)
        doc = self.db.data[self.coll][self.id]
        for path, value in fields.items():
            *head, last = split_path(path)
            node = doc
            for part in head:
                node = node.setdefault(part, {})
            if value is DELETE_FIELD:
                node.pop(last, None)
            else:
                node[last] = copy.deepcopy(value)
        self._touch()

    def delete(self):
        self.db.data.get(self.coll, {}).pop(self.id, None)
        self.db.updated.pop(self._key, None)


class Collection:
    def __init__(self, db, name):
        self.db, self.name = db, name

    def document(self, doc_id):
        return DocRef(self.db, self.name, doc_id)


class WriteOption:
    def __init__(self, last_update_time):
        self.last_update_time = last_update_time


class Batch:
    """All or nothing, as in Firestore: every update is checked before anything is applied."""

    def __init__(self):
        self.checks = []
        self.ops = []

    def set(self, ref, data):
        self.ops.append(lambda: ref.set(data))

    def update(self, ref, fields, option=None):
        self.checks.append(lambda: ref.check(option))
        self.ops.append(lambda: ref.update(fields))

    def delete(self, ref):
        self.ops.append(ref.delete)

    def commit(self):
        for check in self.checks:
            check()
        for op in self.ops:
            op()


class FakeFirestore:
    def __init__(self):
        self.data: dict[str, dict[str, dict]] = {}
        self.updated: dict[tuple[str, str], int] = {}
        self.clock = 0
        self.reads = 0

    def collection(self, name):
        return Collection(self, name)

    def batch(self):
        return Batch()

    def write_option(self, last_update_time):
        return WriteOption(last_update_time)
