// Planigo profile photos: shrink a picked photo to a small square in the browser before upload.
// Pure helpers are tested in Node (site/tests/photo.test.mjs); shrink() needs a browser canvas.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PlanigoPhoto = factory();
})(this, function () {
  var SIZE = 256, MAX_BYTES = 15e6;
  var BAD_TYPE = 'Pick a photo (JPG, PNG, WebP or HEIC).';

  function squareCrop(w, h) {
    var size = Math.min(w, h);
    return { sx: Math.round((w - size) / 2), sy: Math.round((h - size) / 2), size: size };
  }
  function pathFor(uid, stamp, type) { return uid + '/' + stamp + (type === 'image/jpeg' ? '.jpg' : '.webp'); }
  // The same rule as set_avatar() in the database: your own folder, a number, .webp or .jpg.
  function pathOk(uid, path) {
    return typeof path === 'string' && path.indexOf(uid + '/') === 0 && /^[^/]+\/\d+\.(webp|jpg)$/.test(path);
  }
  function checkFile(f) {
    if (!f || !/^image\//.test(f.type || '')) return BAD_TYPE;
    if (f.size > MAX_BYTES) return 'That photo is over 15 MB. Pick a smaller one.';
    return null;
  }

  /* The crop step. The photo sits under a square frame of V px; the person drags it and zooms
     from 1× (the photo just covers the frame) to 4×. A placement is { scale, ox, oy }: screen px
     per photo px, and where the photo's top-left corner is inside the frame. */
  var MAX_ZOOM = 4;
  function base(w, h, V) { return V / Math.min(w, h); }
  function clamp(w, h, V, zoom, ox, oy) {
    var scale = base(w, h, V) * Math.min(MAX_ZOOM, Math.max(1, zoom));
    function c(v, len) { return Math.min(0, Math.max(V - len * scale, v)); } // the frame stays covered
    return { scale: scale, ox: c(ox, w), oy: c(oy, h) };
  }
  function place(w, h, V, zoom) {
    var scale = base(w, h, V) * zoom;
    return clamp(w, h, V, zoom, (V - w * scale) / 2, (V - h * scale) / 2);
  }
  function zoomAt(w, h, V, p, zoom) {
    var z = Math.min(MAX_ZOOM, Math.max(1, zoom)), scale = base(w, h, V) * z;
    var cx = (V / 2 - p.ox) / p.scale, cy = (V / 2 - p.oy) / p.scale; // the photo point under the centre
    return clamp(w, h, V, z, V / 2 - cx * scale, V / 2 - cy * scale);
  }
  function source(V, p) { return { sx: (-p.ox / p.scale) || 0, sy: (-p.oy / p.scale) || 0, size: V / p.scale }; }

  // file → a decoded image (ImageBitmap or <img>)
  function load(file) {
    var p = window.createImageBitmap ? createImageBitmap(file, { imageOrientation: 'from-image' }) : Promise.reject();
    return p.catch(function () {
      return new Promise(function (ok, no) {
        var img = new Image(), url = URL.createObjectURL(file);
        img.onload = function () { ok(img); };
        img.onerror = function () { URL.revokeObjectURL(url); no(new Error('Couldn\'t read that photo. Try a JPG or PNG.')); };
        img.src = url;
      });
    });
  }
  // the chosen square of the photo → { blob, type }: 256px, WebP (JPEG where the browser can't make WebP)
  function render(img, src) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = SIZE;
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, src.sx, src.sy, src.size, src.size, 0, 0, SIZE, SIZE);
    function as(type, q) { return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, type, q); }); }
    return as('image/webp', 0.85).then(function (b) {
      if (b && b.type === 'image/webp') return { blob: b, type: 'image/webp' };
      return as('image/jpeg', 0.85).then(function (j) { return { blob: j, type: 'image/jpeg' }; });
    });
  }

  return { SIZE: SIZE, squareCrop: squareCrop, pathFor: pathFor, pathOk: pathOk, checkFile: checkFile, MAX_ZOOM: MAX_ZOOM, place: place, clamp: clamp, zoomAt: zoomAt, source: source, load: load, render: render };
});
