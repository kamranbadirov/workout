(function () {
  var FLOOR = 84;
  var WIDTH = 120;
  var VIEWBOX = "-4 -8 128 96";
  var SIZE = { head: 4.6, neck: 3, trunk: 23, upper: 14, fore: 13, thigh: 19, shin: 18, foot: 6, hand: 3.5, shoulder: 6, hip: 3.8 };
  var ANKLE = 2;
  var STAND = ANKLE + SIZE.shin + SIZE.thigh;
  var ACCENT = 'style="stroke:var(--accent)"';

  var mirrored = false;

  function rad(a) {
    return (a * Math.PI) / 180;
  }

  function deg(a) {
    return (a * 180) / Math.PI;
  }

  function polar(p, a, len) {
    return [p[0] + Math.cos(rad(a)) * len, p[1] + Math.sin(rad(a)) * len];
  }

  function angleTo(a, b) {
    return deg(Math.atan2(b[1] - a[1], b[0] - a[0]));
  }

  function dist(a, b) {
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }

  function num(n) {
    return String(Math.round(n * 10) / 10);
  }

  function pt(p) {
    var x = mirrored ? WIDTH - p[0] : p[0];
    return num(x) + " " + num(FLOOR - p[1]);
  }

  function path(points) {
    return points
      .map(function (p, i) {
        return (i ? "L" : "M") + pt(p);
      })
      .join(" ");
  }

  function solve(base, spec, l1, l2, defaultBend) {
    if (spec.pts) {
      return { mid: spec.pts[0], end: spec.pts[1], lastAngle: angleTo(spec.pts[0], spec.pts[1]), endAngle: spec.end };
    }
    if (Array.isArray(spec)) {
      var m = polar(base, spec[0], l1);
      return { mid: m, end: polar(m, spec[1], l2), lastAngle: spec[1], endAngle: spec[2] };
    }
    var target = spec.to ? spec.to : [base[0] + spec.r[0], base[1] + spec.r[1]];
    var d = dist(base, target);
    var lo = Math.abs(l1 - l2) + 0.01;
    var hi = l1 + l2 - 0.001;
    d = Math.max(lo, Math.min(hi, d));
    var dir = angleTo(base, target);
    var cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
    var alpha = deg(Math.acos(Math.max(-1, Math.min(1, cos))));
    var bend = spec.bend == null ? defaultBend : spec.bend;
    var mid = polar(base, dir + bend * alpha, l1);
    var endTarget = polar(base, dir, d);
    var last = angleTo(mid, endTarget);
    return { mid: mid, end: polar(mid, last, l2), lastAngle: last, endAngle: spec.end };
  }

  function body(o) {
    var s = o.s || 1;
    var L = {};
    Object.keys(SIZE).forEach(function (k) {
      L[k] = SIZE[k] * s;
    });
    var front = !!o.front;
    var hip = o.at;
    var t = o.t == null ? 90 : o.t;
    var curve = o.c || 0;
    var shoulder = polar(hip, t, L.trunk * (o.tl || 1));
    var back = t + 90;
    var fwd = t - 90;
    var h = o.h == null ? t : o.h;
    var headLen = o.hl == null ? 1 : o.hl;
    var head = polar(shoulder, h, (L.neck + L.head) * headLen);

    var armBase = [shoulder, shoulder];
    var legBase = [hip, hip];
    if (front) {
      armBase = [polar(shoulder, fwd, L.shoulder), polar(shoulder, back, L.shoulder)];
      legBase = [polar(hip, fwd, L.hip), polar(hip, back, L.hip)];
    } else if (o.sh) {
      var shift = Array.isArray(o.sh) ? o.sh : [o.sh, 0];
      var moved = polar(polar(shoulder, fwd, shift[0]), t, shift[1]);
      armBase = [moved, moved];
    }

    var j = { hip: hip, shoulder: shoulder, head: head, neck: polar(shoulder, h, L.neck), elbow: [], hand: [], knee: [], ankle: [], toe: [] };
    var parts = [[], []];

    (o.a || []).forEach(function (spec, i) {
      if (!spec) return;
      var lens = spec.len || [1, 1];
      var bend = front ? (i === 0 ? 1 : -1) : -1;
      var r = solve(armBase[i], spec, L.upper * lens[0], L.fore * lens[1], bend);
      var pts = [armBase[i], r.mid, r.end];
      if (r.endAngle != null) pts.push(polar(r.end, r.endAngle, L.hand * (spec.hand || 1)));
      j.elbow[i] = r.mid;
      j.hand[i] = r.end;
      parts[i].push(path(pts));
    });

    (o.l || []).forEach(function (spec, i) {
      if (!spec) return;
      var lens = spec.len || [1, 1];
      var bend = front ? (i === 0 ? 1 : -1) : 1;
      var r = solve(legBase[i], spec, L.thigh * lens[0], L.shin * lens[1], bend);
      var pts = [legBase[i], r.mid, r.end];
      var footAngle = r.endAngle;
      var footLen = L.foot * (lens[2] || 1);
      if (footAngle == null) {
        if (front) {
          footAngle = i === 0 ? t - 90 : t + 90;
          footLen = L.foot * 0.45;
        } else {
          footAngle = r.lastAngle + 90;
        }
      }
      if (spec.foot !== false) pts.push(polar(r.end, footAngle, footLen));
      j.knee[i] = r.mid;
      j.ankle[i] = r.end;
      j.toe[i] = pts[3] || r.end;
      parts[i].push(path(pts));
    });

    var trunkPath;
    if (curve) {
      var mid = polar(polar(hip, t, (L.trunk * (o.tl || 1)) / 2), back, curve * 2);
      trunkPath = "M" + pt(hip) + " Q" + pt(mid) + " " + pt(shoulder);
    } else {
      trunkPath = path([hip, shoulder]);
    }
    var core = [trunkPath, path([shoulder, j.neck])];
    if (front && o.hips !== false) core.push(path([legBase[0], legBase[1]]));
    if (front && o.shoulders !== false) core.push(path([armBase[0], armBase[1]]));

    var svg = "";
    var farOpacity = front || o.fade === false ? 1 : 0.4;
    if (parts[1].length) {
      svg += '<g opacity="' + farOpacity + '"><path d="' + parts[1].join(" ") + '"/></g>';
    }
    svg += '<path d="' + core.join(" ") + '"/>';
    svg += '<circle cx="' + pt(head).split(" ")[0] + '" cy="' + pt(head).split(" ")[1] + '" r="' + num(L.head) + '"/>';
    if (!front && o.nose !== false) {
      var noseAngle = h - 90 + (o.nod || 0);
      svg += '<path d="' + path([polar(head, noseAngle, L.head), polar(head, noseAngle, L.head + 1.8 * s)]) + '" stroke-width="2.4"/>';
    }
    if (o.shut) {
      svg += '<path d="' + path([polar(head, h + 90 + 25, L.head + 1.5), polar(head, h - 90 - 25, L.head + 1.5)]) + '" stroke-width="2"/>';
    }
    if (parts[0].length) svg += '<path d="' + parts[0].join(" ") + '"/>';
    return { svg: svg, j: j };
  }

  function thin(d, w, op) {
    return '<path d="' + d + '" stroke-width="' + (w || 1.6) + '"' + (op ? ' opacity="' + op + '"' : "") + "/>";
  }

  var K = {
    STAND: STAND,
    ANKLE: ANKLE,
    SIZE: SIZE,
    polar: polar,
    angleTo: angleTo,
    body: function (o) {
      return body(o);
    },
    line: function (a, b, w, op) {
      return thin(path([a, b]), w || 3, op);
    },
    poly: function (pts, w, op) {
      return thin(path(pts), w || 3, op);
    },
    floor: function (x1, x2, y) {
      y = y || 0;
      return thin(path([[x1 == null ? 4 : x1, y], [x2 == null ? 116 : x2, y]]), 1.6, 0.55);
    },
    wall: function (x, y1, y2) {
      return thin(path([[x, y1 || 0], [x, y2 || 80]]), 1.6, 0.55);
    },
    rect: function (x, y, w, h, sw, op) {
      return thin(path([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]), sw || 2, op);
    },
    bench: function (x1, x2, h) {
      return (
        thin(path([[x1, h], [x2, h]]), 3.2) +
        thin(path([[x1 + 3, h], [x1 + 3, 0]]), 2) +
        thin(path([[x2 - 3, h], [x2 - 3, 0]]), 2)
      );
    },
    mat: function (x, y, w, h) {
      var c = pt([x, y + h]).split(" ");
      return '<rect x="' + c[0] + '" y="' + c[1] + '" width="' + w + '" height="' + h + '" rx="3" stroke-width="1.6" opacity="0.45"/>';
    },
    box: function (x, w, h) {
      return thin(path([[x, 0], [x, h], [x + w, h], [x + w, 0]]), 2);
    },
    ball: function (p, r) {
      r = r || 2.6;
      var c = pt(p).split(" ");
      return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '" stroke-width="1.8" style="fill:var(--accent);fill-opacity:.55"/>';
    },
    circle: function (p, r, sw, op) {
      var c = pt(p).split(" ");
      return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '" stroke-width="' + (sw || 2) + '"' + (op ? ' opacity="' + op + '"' : "") + "/>";
    },
    roller: function (p, r) {
      r = r || 4.4;
      return K.circle(p, r, 2) + K.circle(p, r * 0.35, 1.4);
    },
    band: function (a, b) {
      return thin(path([a, b]), 1.4);
    },
    bandPath: function (pts) {
      return thin(path(pts), 1.4);
    },
    dumbbell: function (p, a) {
      a = a || 0;
      var e1 = polar(p, a, 3.4);
      var e2 = polar(p, a + 180, 3.4);
      return (
        thin(path([e1, e2]), 2) +
        thin(path([polar(e1, a + 90, 2.6), polar(e1, a - 90, 2.6)]), 3) +
        thin(path([polar(e2, a + 90, 2.6), polar(e2, a - 90, 2.6)]), 3)
      );
    },
    kettlebell: function (p, up) {
      var c = up ? [p[0], p[1] + 4.2] : [p[0], p[1] - 4.2];
      var h1 = up ? [p[0] - 1.6, p[1] + 1] : [p[0] - 1.6, p[1] - 1];
      var h2 = up ? [p[0] + 1.6, p[1] + 1] : [p[0] + 1.6, p[1] - 1];
      return K.circle(c, 3.4, 2) + thin(path([h1, p, h2]), 2);
    },
    arrow: function (a, b) {
      var dir = angleTo(b, a);
      var d = path([a, b]) + " " + path([polar(b, dir + 30, 3.2), b, polar(b, dir - 30, 3.2)]);
      return '<path d="' + d + '" stroke-width="2.2" ' + ACCENT + "/>";
    },
    arc: function (c, r, a1, a2) {
      var steps = 12;
      var pts = [];
      for (var i = 0; i <= steps; i++) pts.push(polar(c, a1 + ((a2 - a1) * i) / steps, r));
      var end = pts[steps];
      var tangent = a2 > a1 ? a2 + 90 : a2 - 90;
      var back = tangent + 180;
      var d = path(pts) + " " + path([polar(end, back + 30, 3.2), end, polar(end, back - 30, 3.2)]);
      return '<path d="' + d + '" stroke-width="2.2" ' + ACCENT + "/>";
    },
    guide: function (a, b) {
      return '<path d="' + path([a, b]) + '" stroke-width="1.6" stroke-dasharray="2 3" ' + ACCENT + "/>";
    },
    dot: function (p, r) {
      var c = pt(p).split(" ");
      return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (r || 2.2) + '" stroke="none" style="fill:var(--accent)"/>';
    },
    text: function (p, str, size) {
      var c = pt(p).split(" ");
      return (
        '<text x="' + c[0] + '" y="' + c[1] + '" font-size="' + (size || 7) + '" text-anchor="middle" stroke="none"' +
        ' style="fill:var(--accent);font-family:inherit;font-weight:600">' + str + "</text>"
      );
    },
  };

  function render(frame, mirror) {
    mirrored = !!mirror;
    var items = typeof frame === "function" ? frame(K) : frame;
    var out = (Array.isArray(items) ? items : [items])
      .map(function (item) {
        if (!item) return "";
        if (typeof item === "string") return item;
        if (item.svg) return item.svg;
        return body(item).svg;
      })
      .join("");
    mirrored = false;
    return out;
  }

  K.figure = function (start, end, opts) {
    opts = opts || {};
    return {
      svg: {
        viewBox: opts.viewBox || VIEWBOX,
        start: render(start, opts.mirror),
        end: render(end, opts.mirror),
      },
    };
  };

  window.KineticFigures = K;
})();
