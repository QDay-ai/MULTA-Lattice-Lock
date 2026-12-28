// DOM-free engine core: shared by the browser now and a Cloudflare Worker later.
(function (QD) {
  QD.levels = {};
  QD.register = function (level) { QD.levels[level.id] = level; };
  // Difficulty 1-4 is carried in the seed suffix; 0 = default.
  QD.tier = function (seed) { var m = /@([1-4])/.exec(seed); return m ? +m[1] : 0; };
  QD.rng = function (seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return function () {
      h = (h + 0x6D2B79F5) | 0;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // Replays every move; the only authority on whether an answer is correct.
  QD.validate = function (puzzle, moves) {
    var level = QD.levels[puzzle.level], path = [0];
    if (!Array.isArray(moves)) return { ok: false, error: 'Invalid submission.' };
    if (level.verify) {
      var bad = level.verify(puzzle, moves);
      return bad ? { ok: false, error: bad } : { ok: true, moves: moves.length };
    }
    for (var i = 0; i < moves.length; i++) {
      var error = level.check(puzzle, path, moves[i]);
      if (error) return { ok: false, error: error };
      path.push(moves[i]);
    }
    if (path[path.length - 1] !== puzzle.target) return { ok: false, error: 'Reach T before submitting.' };
    return { ok: true, moves: moves.length };
  };
  QD.score = function (puzzle, moves, ms, hints) {
    return Math.round((puzzle.mult || 1) * Math.max(0, 1000 + Math.max(0, 300 - Math.floor(ms / 1000) * 2)
      - (puzzle.par ? (moves.length - puzzle.par) * 50 : 0) - hints * 100
      + (moves.indexOf(puzzle.shard) >= 0 ? 200 : 0)));
  };
})(globalThis.QD = globalThis.QD || {});
