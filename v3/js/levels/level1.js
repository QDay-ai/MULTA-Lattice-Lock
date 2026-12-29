// Level 01: ordered keys, walls, move limit, optional shard.
(function (QD) {
  var N = 6, T = N * N - 1;
  function adj(i) {
    return [i - N, i + N, i % N ? i - 1 : -1, i % N < N - 1 ? i + 1 : -1].filter(function (n) { return n >= 0 && n <= T; });
  }
  function dist(a, b) { return Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)); }
  // null means the step is legal.
  function check(p, path, to) {
    var from = path[path.length - 1];
    if (from === p.target) return 'The path already ends at T.';
    if (adj(from).indexOf(to) < 0) return 'Pick a neighbouring cell.';
    if (p.walls.indexOf(to) >= 0) return 'That cell is a wall.';
    if (path.indexOf(to) >= 0) return 'A path cannot cross itself.';
    if (path.length > p.limit) return 'Move limit reached. Undo or reset.';
    var k = p.keys.indexOf(to);
    if (k > 0 && path.indexOf(p.keys[k - 1]) < 0) return 'Collect key ' + k + ' first.';
    if (to === p.target && p.keys.some(function (x) { return path.indexOf(x) < 0; })) return 'T is locked until you have every key.';
    if (to === p.target && p.requireShard && path.indexOf(p.shard) < 0) return 'T is locked until you collect the crystal.';
    return null;
  }
  // Shortest legal completion of a partial path, or null. Iterative deepening with a node budget.
  function solve(p, prefix) {
    var path = (prefix || [0]).slice(), budget = 80000;
    function bound(at) {
      var c = at, d = 0;
      p.keys.forEach(function (k) { if (path.indexOf(k) < 0) { d += dist(c, k); c = k; } });
      return d + dist(c, T);
    }
    function dfs(left) {
      var at = path[path.length - 1];
      if (at === T) return true;
      if (--budget < 0 || bound(at) > left) return false;
      var next = adj(at);
      for (var i = 0; i < next.length; i++) {
        if (check(p, path, next[i])) continue;
        path.push(next[i]);
        if (dfs(left - 1)) return true;
        path.pop();
      }
      return false;
    }
    var used = path.length - 1;
    for (var len = bound(path[path.length - 1]); used + len <= p.limit && budget > 0; len += 2) {
      if (dfs(len)) return path;
    }
    return null;
  }
  function generate(seed) {
    var d = QD.tier(seed) || 2, nk = [2, 3, 3, 4][d - 1], nw = [6, 8, 9, 10][d - 1];
    for (var salt = 0; salt < 6000; salt++) {
      var R = QD.rng(seed + ':' + salt), cells = [];
      for (var i = 1; i < T; i++) cells.push(i);
      for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), x = cells[i]; cells[i] = cells[j]; cells[j] = x; }
      var p = {
        id: seed, level: 'L1', version: 1, type: 'multi-key-lock', size: N, target: T,
        tier: d, mult: [1, 1.5, 2, 3][d - 1], keys: cells.slice(0, nk), shard: cells[nk], walls: cells.slice(nk + 1, nk + 1 + nw), limit: T,
        objective: 'Reach T after collecting keys 1, 2, 3 in order.'
      };
      var best = solve(p);
      if (best && best.length - 1 >= [10, 14, 14, 16][d - 1]) { p.par = best.length - 1; p.limit = p.par + [8, 6, 3, 1][d - 1]; return p; }
    }
    throw new Error('No solvable puzzle for ' + seed);
  }
  QD.register({ id: 'L1', version: 1, generate: generate, check: check, solve: solve });
})(globalThis.QD);
