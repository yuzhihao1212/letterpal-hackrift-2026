// Letterpal's service worker: phone reminders only. It shows a reminder a helper sent and opens the
// letters when it's tapped. It caches nothing and never touches the page's requests. Registered
// only when the senior turns reminders on (web/app.js, the Family page).

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch {}
  event.waitUntil(self.registration.showNotification(data.title || "Letterpal", {
    body: data.body || "",
    icon: "/brand/icon-192.png",
    tag: data.tag, // a second reminder about the same step replaces the first
    data: { url: data.url || "/" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin);
  if (url.origin !== self.location.origin) return; // only ever our own pages
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => new URL(c.url).origin === url.origin);
    if (open) return open.navigate(url.href).then((c) => (c || open).focus()).catch(() => open.focus());
    return self.clients.openWindow(url.href);
  }));
});
