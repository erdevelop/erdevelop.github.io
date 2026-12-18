/* Matai · sembolik hesap işçisi (Algebrite). Ana sayfayı kilitlemesin diye ayrı iş parçacığında çalışır;
   takılan bir hesap ana sayfadan zaman aşımıyla kapatılır. */
self.window = self;
importScripts('lib/algebrite.js?v=1.4.0');
self.onmessage = function (e) {
  var d = e.data || {}, out = [];
  (d.komutlar || []).forEach(function (k) {
    try {
      Algebrite.run('clearall');
      var r = String(Algebrite.run(k));
      out.push(/Stop|error|nil|\?/i.test(r) || r === '' ? null : r);
    } catch (err) { out.push(null); }
  });
  self.postMessage({ id: d.id, out: out });
};
