// Gogo, Planigo's mascot. An amber idea-blob with a lightbulb antenna and a little tie.
// Usage: <span class="gogo" data-gogo="happy|cheer|cool|think|oops|wave"></span>, or window.Gogo.svg(mood)
(function () {
  var DEFS =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="gg-body" cx="34%" cy="26%" r="82%"><stop offset="0" stop-color="#FFE68A"/><stop offset=".38" stop-color="#FFB524"/><stop offset=".78" stop-color="#F27A0E"/><stop offset="1" stop-color="#B94C00"/></radialGradient>' +
    '<radialGradient id="gg-belly" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#FFF6D6"/><stop offset="1" stop-color="#FFD36B" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gg-bulb" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#FFF1A8"/><stop offset="1" stop-color="#FFC233"/></radialGradient>' +
    '<radialGradient id="gg-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFE27A" stop-opacity=".9"/><stop offset="1" stop-color="#FFB21E" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="gg-foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A2E"/><stop offset="1" stop-color="#C45200"/></linearGradient>' +
    '<linearGradient id="gg-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA526"/><stop offset="1" stop-color="#D86100"/></linearGradient>' +
    '<linearGradient id="gg-tie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3F66"/><stop offset="1" stop-color="#171A30"/></linearGradient>' +
    '<linearGradient id="gg-shade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B342C"/><stop offset=".5" stop-color="#0E0C0A"/><stop offset="1" stop-color="#2A241E"/></linearGradient>' +
    '<radialGradient id="gg-iris" cx="50%" cy="70%" r="60%"><stop offset="0" stroke="none" stop-color="#9a5418"/><stop offset=".6" stop-color="#4a2207"/><stop offset="1" stop-color="#1f0d02"/></radialGradient>' +
    '<radialGradient id="gg-cheek"><stop offset="0" stop-color="#ff4f2e" stop-opacity=".6"/><stop offset="1" stop-color="#ff4f2e" stop-opacity="0"/></radialGradient>' +
    '<clipPath id="gg-eyeL"><ellipse cx="81" cy="99" rx="17" ry="19.5"/></clipPath><clipPath id="gg-eyeR"><ellipse cx="119" cy="99" rx="17" ry="19.5"/></clipPath>' +
    '</defs></svg>';

  var INK = '#5A1F00';

  function arms(mood) {
    if (mood === 'cheer') {
      return '<path class="gg-arm gg-arm--l" d="M44 104 C28 92 22 72 30 66 C38 60 48 78 54 96Z" fill="url(#gg-arm)"/>' +
             '<path class="gg-arm gg-arm--r" d="M156 104 C172 92 178 72 170 66 C162 60 152 78 146 96Z" fill="url(#gg-arm)"/>';
    }
    if (mood === 'wave') {
      return '<path class="gg-arm" d="M36 118 C22 122 18 138 26 144 C33 148 41 138 43 130Z" fill="url(#gg-arm)"/>' +
             '<path class="gg-arm gg-arm--wave" d="M156 102 C170 88 174 70 166 64 C158 58 150 76 146 92Z" fill="url(#gg-arm)"/>';
    }
    if (mood === 'think') {
      return '<path class="gg-arm" d="M36 118 C22 122 18 138 26 144 C33 148 41 138 43 130Z" fill="url(#gg-arm)"/>' +
             '<path class="gg-arm" d="M160 122 C150 132 134 134 126 128 C120 122 132 116 150 114Z" fill="url(#gg-arm)"/>';
    }
    return '<path class="gg-arm" d="M36 118 C22 122 18 138 26 144 C33 148 41 138 43 130Z" fill="url(#gg-arm)"/>' +
           '<path class="gg-arm" d="M164 118 C178 122 182 138 174 144 C167 148 159 138 157 130Z" fill="url(#gg-arm)"/>';
  }

  function eyes(mood) {
    if (mood === 'cheer') {
      return '<path d="M66 103 Q80 86 94 103" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
             '<path d="M106 103 Q120 86 134 103" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>';
    }
    if (mood === 'cool') {
      return '<g class="gg-shades">' +
             '<path d="M52 90 H148 V96 H52Z" fill="#0E0C0A"/>' +
             '<path d="M56 92 H95 C97 92 98 94 97 98 L93 112 C92 116 89 118 85 118 H66 C60 118 56 114 56 108Z" fill="url(#gg-shade)"/>' +
             '<path d="M105 92 H144 V108 C144 114 140 118 134 118 H115 C111 118 108 116 107 112 L103 98 C102 94 103 92 105 92Z" fill="url(#gg-shade)"/>' +
             '<path d="M62 99 L73 99" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>' +
             '<path d="M111 99 L122 99" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>' +
             '</g>';
    }
    var px = 1, py = 2;
    if (mood === 'think') { px = -4; py = -5; }
    if (mood === 'oops') { px = 0; py = 4; }
    function one(cx, clip) {
      var x = cx + px, y = 99 + py;
      return '<ellipse cx="' + cx + '" cy="99" rx="17" ry="19.5" fill="#fff"/>' +
        '<g clip-path="url(#' + clip + ')">' +
          '<circle cx="' + x + '" cy="' + y + '" r="12.5" fill="url(#gg-iris)"/>' +
          '<circle cx="' + x + '" cy="' + y + '" r="6.4" fill="#0d0602"/>' +
          '<circle cx="' + (x + 4) + '" cy="' + (y - 5) + '" r="4.6" fill="#fff"/>' +
          '<circle cx="' + (x - 4) + '" cy="' + (y + 5) + '" r="1.8" fill="#fff" opacity=".9"/>' +
        '</g>' +
        '<ellipse cx="' + cx + '" cy="99" rx="17" ry="19.5" fill="none" stroke="#9a3f00" stroke-opacity=".45" stroke-width="1.5"/>';
    }
    return '<g class="gg-eyes">' + one(81, 'gg-eyeL') + one(119, 'gg-eyeR') + '</g>';
  }

  function brows(mood) {
    if (mood === 'cool') return '';
    var s = '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
    if (mood === 'oops') return '<path d="M68 74 Q78 77 88 71' + s + '<path d="M112 71 Q122 77 132 74' + s;
    if (mood === 'think') return '<path d="M68 72 Q78 63 89 69' + s + '<path d="M112 77 Q122 75 132 77' + s;
    if (mood === 'cheer') return '<path d="M68 73 Q78 66 88 71' + s + '<path d="M112 71 Q122 66 132 73' + s;
    return '<path d="M68 76 Q78 69 88 73' + s + '<path d="M112 73 Q122 69 132 76' + s;
  }

  function mouth(mood) {
    var tongue = '#FF6A4A';
    if (mood === 'cheer') return '<path d="M85 121 Q100 125 115 121 Q113 141 100 141 Q87 141 85 121Z" fill="' + INK + '"/><path d="M92 136 Q100 129 108 136 Q100 142 92 136Z" fill="' + tongue + '"/>';
    if (mood === 'cool') return '<path d="M90 128 Q102 134 112 124" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
    if (mood === 'think') return '<path d="M94 129 Q101 126 108 129" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
    if (mood === 'oops') return '<ellipse cx="100" cy="129" rx="5.5" ry="6.5" fill="' + INK + '"/>';
    return '<path d="M90 123 Q100 126 110 123 Q108 135 100 135 Q92 135 90 123Z" fill="' + INK + '"/><path d="M95 131.5 Q100 127.5 105 131.5 Q100 135 95 131.5Z" fill="' + tongue + '"/>';
  }

  function extras(mood) {
    if (mood === 'oops') return '<path class="gg-sweat" d="M150 62 C144 72 144 78 150 80 C156 78 156 72 150 62Z" fill="#9FD8FF" opacity=".9"/>';
    if (mood === 'think') return '<g class="gg-q"><text x="150" y="44" font-family="Baloo 2, system-ui, sans-serif" font-weight="800" font-size="26" fill="#FFE27A">?</text></g>';
    if (mood === 'cheer') return '<g class="gg-spark" fill="#FFE27A"><path d="M24 40 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/><path d="M176 34 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z"/></g>';
    return '';
  }

  function svg(mood, label) {
    mood = mood || 'happy';
    var a11y = label ? ' role="img" aria-label="' + label + '"' : ' aria-hidden="true"';
    return '<svg class="gg gg--' + mood + '" viewBox="0 0 200 206"' + a11y + ' focusable="false">' +
      '<ellipse class="gg-shadow" cx="100" cy="198" rx="50" ry="7" fill="#000" opacity=".45"/>' +
      '<g class="gg-bob">' +
        '<g class="gg-antenna"><path d="M100 42 C99 30 106 20 116 14" fill="none" stroke="#D96A06" stroke-width="5" stroke-linecap="round"/>' +
        '<circle class="gg-halo" cx="118" cy="12" r="18" fill="url(#gg-halo)"/>' +
        '<circle cx="118" cy="12" r="9" fill="url(#gg-bulb)"/></g>' +
        '<ellipse cx="76" cy="186" rx="17" ry="9" fill="url(#gg-foot)"/><ellipse cx="124" cy="186" rx="17" ry="9" fill="url(#gg-foot)"/>' +
        arms(mood) +
        '<path d="M100 38 C148 38 170 76 170 118 C170 162 140 184 100 184 C60 184 30 162 30 118 C30 76 52 38 100 38Z" fill="url(#gg-body)"/>' +
        '<path d="M56 66 C66 52 80 46 94 45" fill="none" stroke="#FFF3C9" stroke-width="5" stroke-linecap="round" opacity=".75"/>' +
        '<ellipse cx="100" cy="150" rx="42" ry="30" fill="url(#gg-belly)" opacity=".9"/>' +
        '<ellipse cx="59" cy="121" rx="11" ry="7" fill="url(#gg-cheek)"/><ellipse cx="141" cy="121" rx="11" ry="7" fill="url(#gg-cheek)"/>' +
        '<path d="M93 144 H107 L104 151 L110 169 L100 178 L90 169 L96 151Z" fill="url(#gg-tie)"/><path d="M96 151 H104" stroke="#5B6197" stroke-width="2"/>' +
        brows(mood) + eyes(mood) + mouth(mood) + extras(mood) +
      '</g></svg>';
  }

  function mount(scope) {
    (scope || document).querySelectorAll('[data-gogo]').forEach(function (el) {
      if (el.dataset.gogoDone === el.dataset.gogo) return;
      el.innerHTML = svg(el.dataset.gogo, el.getAttribute('data-gogo-label'));
      el.dataset.gogoDone = el.dataset.gogo;
    });
  }

  if (!document.getElementById('gg-defs')) {
    var holder = document.createElement('div');
    holder.id = 'gg-defs';
    holder.innerHTML = DEFS;
    (document.body || document.documentElement).prepend(holder);
  }
  window.Gogo = { svg: svg, mount: mount };
  mount();
})();
