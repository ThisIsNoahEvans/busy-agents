  function fieldScene(state, {
    actor, box, art, line, spark, paper, parcel, smoke, phase, beat, bob, still,
    ink, white, mint, gold, blue, red, violet, pink
  }) {
    const slate = '#494469'
    // Freeze on the action, even for props that start outside the frame.
    const p = still ? 4 : phase
    const sweep = [0, 1, 3, 5, 6, 5, 3, 1][p]
    function hand(x, y, from = 17) {
      line(from, 17, x, y, mint, 2)
      art(x - 1, y - 1, ['.ww.', 'wwww', '.ww.'])
    }
    function helper(x, y) {
      art(x, y, [
        '....gg....', '....d.....', '.vvvvvvvv.', 'vwwwwwwwwv',
        'vwiwwiwwwv', 'vwwwwwwwwv', '.vvvvvvvv.', '..dddddd..',
        '.vbbbbbbv.', '.vbwwbbbv.', '..bbbbbb..', '..dd..dd..'
      ])
    }
    function folder(x, y, color = gold) {
      box(x, y, 5, 2, color)
      box(x, y + 1, 11, 7, color)
      box(x + 1, y + 2, 9, 2, white)
      box(x, y + 4, 11, 1, slate)
      box(x + 2, y + 6, 4, 1, ink)
    }
    function screen(x = 25, w = 23, y = 4) {
      box(x + Math.floor(w / 2) - 2, 18, 4, 4, violet)
      box(x + 3, 22, w - 6, 1, ink)
      box(x, y, w, 19 - y)
      box(x + 1, y + 1, w - 2, 16 - y, slate)
      box(x + w - 4, 17, 2, 1, mint)
    }
    function lens(x, y) {
      hand(x - 7, y + 7)
      line(x - 7, y + 7, x - 3, y + 3, gold, 2)
      art(x - 4, y - 4, [
        '..wwwww..', '.wbbbbbw.', 'wbww...bw', 'wbw....bw', 'wb.....bw',
        'wb.....bw', 'wb.....bw', '.wbbbbbw.', '..wwwww..'
      ])
    }
    function globe() {
      art(27, 3, [
        '.....bbbbbbb.....', '...bbwwbbbbbbb...', '..bmmmmmbbbbwwb..',
        '.bmmmmmmmbbmmmmb.', '.bmmmmmbbbbmmmmb.', 'bbbmmmbbbbbbmmbbb',
        'bbbbmmbbbbbbbbbbb', 'bbbbbmmmbbbmmmmbb', 'bbbbmmmmmbmmmmmbb',
        'bbbbmmmmmbbmmmbbb', 'bbbbbmmmbbbmmbbbb', 'bbbbbmmbbbbbbbbbw',
        '.bbbbmmbbbbbbbbw.', '.bbbbmbbbbbbbbbw.', '..bbbbbbbbbbbbw..',
        '...bbbbbwwwwwb...', '.....bbbbbbb.....'
      ])
    }
    function rack(y) {
      box(30, y, 18, 6)
      box(31, y + 1, 16, 4, slate)
      for (let x = 33; x < 40; x += 2) box(x, y + 2, 1, 2, violet)
      box(43, y + 2, 2, 2, (p + y) % 4 ? mint : gold)
    }

    switch (state) {
      case 'spawn': {
        actor()
        box(26, 3, 22, 20, violet)
        box(27, 4, 20, 18)
        helper(32, 10)
        const door = [10, 9, 6, 3, 1, 1, 1, 5][p]
        for (const x of [27, 47 - door]) {
          box(x, 4, door, 18, slate)
          box(x, 5, 1, 16, blue)
        }
        art(34, 0, ['..g..', '.ggg.', 'ggggg'])
        hand(23, 15 - bob)
        if (door === 1) spark(47, 3)
        break
      }
      case 'delegate':
      case 'handoff': {
        actor()
        helper(40, 11 - beat)
        const x = 22 + Math.min(p, 6) * 2
        const y = 12 - bob
        hand(Math.min(27, x), y + 4)
        line(41, 18, Math.max(x + 5, 35), y + 4, violet, 2)
        if (state === 'delegate') folder(x - 2, y - 2)
        else {
          line(x, y + 5, x + 6, y - 4, red, 3)
          line(x + 4, y - 1, x + 5, y - 2, white, 3)
          box(23, 6, 3 + p, 1, gold)
        }
        if (p >= 5) spark(39, y - 4)
        break
      }
      case 'send':
      case 'receive': {
        actor()
        const outgoing = state === 'send'
        const t = outgoing ? p : 7 - p
        const x = 20 + 3 * t, y = [11, 9, 6, 4, 3, 3, 4, 6][t]
        const wing = ['wwwwwwwwwww', '.wwwwwbbb..', '..wbbbww...', '...bwww....', '...bw......', '...b.......']
        hand(21 + Math.min(t, 3), 16 - Math.min(t, 3))
        art(x, y, outgoing ? wing : wing.map(row => [...row].reverse().join('')))
        if (t < 2) spark(x + 6, y - 2)
        else if (outgoing || t < 6) box(outgoing ? x - 6 : x + 11, y + 2, 4, 1, blue)
        break
      }
      case 'requestReview':
        actor()
        paper(30, 5)
        paper(33, 7)
        lens(33 + sweep, 10 + bob)
        break
      case 'waitTeam':
        actor()
        for (let i = 0; i < 3; i++) {
          const x = 19 + i * 11
          helper(x, 11 - (p === i * 2 ? 2 : 0))
          box(x + 1, 3, 8, 5)
          box(x + 2, 4, 6, 3, p >= i * 2 + 1 ? mint : slate)
          if (p === i * 2) spark(x + 5, 5)
        }
        break
      case 'collect':
        actor()
        for (let i = 0; i < 3; i++) {
          const t = Math.min(3, Math.max(0, p - i * 2))
          folder(38 - t * 5, 15 - i * 5 - [0, 2, 2, 0][t], [gold, blue, pink][i])
        }
        hand(23 + beat, 18 - p)
        break
      case 'taskDone': {
        const x = 14 - p * 2
        actor(x, -beat)
        parcel(x + 16, 12 - beat)
        hand(x + 17, 19 - beat, x + 15)
        art(x + 19, 4 - bob, ['.....mm', '....mm.', 'm..mm..', 'mmmm...', '.mm....'])
        break
      }
      case 'interrupt':
        actor()
        art(17, 12 - beat, ['ggggggggggg.', 'wwwwggiiiggg', '....ggiwiggg', '....ggiiiggg', '.....gggggg.', '......gggg..'])
        hand(23, 18 - beat)
        for (const dy of [-1, 0, 1]) line(31 + bob, 13 + dy * 3, 36 + sweep, 13 + dy * 7, gold, 2)
        break
      case 'dismiss':
        actor()
        box(24, 13, 18, 10)
        box(25, 14, 16, 8, slate)
        paper(29, 2 + Math.min(p * 2, 10))
        box(24, 15, 18, 7, violet)
        box(24, 15, 18, 2)
        box(31, 16, 4, 3, gold)
        hand(27, 6 + Math.min(p * 2, 10))
        if (p > 5) art(29, 11, ['gggggggg', 'g......g'])
        break
      case 'remote':
        actor()
        for (let i = 0; i < 16; i++) {
          const angle = Math.PI * i / 8
          box(35 + Math.round(11 * Math.cos(angle)), 10 + Math.round(10 * Math.sin(angle)), 3, 3,
            [blue, violet, pink, white][(i + p) % 4])
        }
        helper(31, 6 - bob)
        spark(22, 10 + sweep, mint)
        break
      case 'parallel':
        actor()
        for (const y of [9, 20]) {
          box(21, y, 30, 4)
          for (let x = 22; x < 50; x += 4) box(x + beat, y + 1, 2, 2, violet)
          folder(22 + (y === 9 ? p : 7 - p) * 2, y - 8, y === 9 ? blue : gold)
        }
        break
      case 'coordinate':
        actor()
        box(25, 2, 25, 18)
        box(26, 3, 23, 16, white)
        for (const x of [29, 37, 45]) {
          line(37, 7, x, 14, slate)
          box(x - 2, 13, 4, 3, x === 29 ? red : blue)
          box(x, 20, 2, 4, slate)
        }
        box(34, 5, 6, 4, mint)
        hand(22, 16 - bob)
        line(22, 16 - bob, 29 + sweep * 2, 13 - bob * 3, ink)
        spark(29 + sweep * 2, 13 - bob * 3, red)
        break
      case 'navigate':
        actor()
        globe()
        art(25 + 2 * p, 9 - sweep, ['..rrr..', '.rwwwr.', '.rwwwr.', '..rrr..', '...r...'])
        hand(25, 17 - bob)
        break
      case 'click': {
        actor()
        const down = p === 4 || p === 5
        box(23, 4, 20, 10)
        box(24, down ? 7 : 5, 18, down ? 6 : 7, down ? mint : violet)
        art(31, 3 + sweep, ['wi.......', 'wwi......', 'wwwi.....', 'wwwwi....', 'wwwwwi...', 'wwwwwwi..',
          'wwwwwwwi.', 'wwwwwwwwi', 'wwwiiiii.', 'wwiwwi...', 'wi.iwwi..', '....iwi..'])
        if (down) spark(29, 7)
        hand(22, down ? 20 : 18)
        break
      }
      case 'typeForm':
        actor()
        screen(24, 24, 1)
        for (const y of [4, 9]) box(27, y, 18, 4, white)
        for (let i = 0; i <= p; i++) box(28 + i % 4 * 3, i < 4 ? 5 : 10, 2, 2, ink)
        box(19, 16, 26, 8)
        for (let i = 0; i < 16; i++)
          box(20 + i % 8 * 3, 17 + Math.floor(i / 8) * 3, 2, 2, i === p ? gold : violet)
        hand(20 + p, 16 + beat)
        break
      case 'scroll':
        actor()
        screen(25, 21, 1)
        box(27, 3, 15, 13, white)
        for (let i = 0; i < 13; i++) {
          const row = (i + p * 2) % 8
          if (row < 3) box(28, 3 + i, 13, 1, blue)
          if (row === 4 || row === 6) box(28, 3 + i, row === 4 ? 12 : 7, 1, slate)
        }
        box(43, 3 + p, 1, 5, mint)
        hand(22, 13 + sweep)
        break
      case 'dom':
        actor()
        screen()
        art(28, 7, ['..m...m...m....gg', '.m...m.....m.....', 'm....m......m....', '.m..m......m.....', '..m.m.....m....gg'])
        box(31, 14, 10, 1, pink)
        lens(31 + sweep * 2, 9 + bob)
        break
      case 'consoleError':
        actor()
        screen(25, 24, 8)
        art(28, 10, ['r...r..wwwwwwwwww', '.r.r.............', '..r....ggggg.....', '.r.r.............', 'r...r..wwwwww....'])
        smoke(35, 8)
        smoke(41, 9)
        if (beat) spark(26, 6, red)
        break
      case 'network':
        actor()
        for (const x of [21, 45]) {
          box(x, 8, 6, 12)
          box(x + 1, 9, 4, 8, slate)
          box(x + 2, 10, 2, 2, mint)
        }
        for (const y of [12, 17]) {
          box(26, y, 20, 2, violet)
          box(27 + (y === 12 ? p : 7 - p) * 2, y - 1, 4, 4, y === 12 ? gold : blue)
        }
        break
      case 'record':
        actor()
        for (const dx of [-7, 7]) line(32, 15, 32 + dx, 22, violet, 2)
        box(23, 7, 18, 10)
        box(24, 8, 16, 8, slate)
        art(41, 8, ['....bb', '..bbbb', 'bbbbbb', 'bbbbbb', 'bbbbbb', 'bbbbbb', '..bbbb', '....bb'])
        for (const x of [25, 33]) {
          art(x, 1, ['.wwww.', 'wddddw', 'wddddw', 'wddddw', 'wddddw', '.wwww.'])
          box(x + 1 + p % 4, p < 4 ? 2 : 5, 1, 1, white)
        }
        box(26, 10, 4, 4, p < 6 ? red : pink)
        hand(23, 13)
        break
      case 'compare':
        actor()
        for (const x of [21, 37]) {
          screen(x, 14)
          box(x + 2, 6, 10, 9, blue)
          art(x + 2, 9, ['....m.....', '...mmm....', '..mmmmm..m', '.mmmmmmmmm', 'mmmmmmmmmm', 'mmmmmmmmmm'])
          box(x + 8, 7, 2, 2, x === 21 ? gold : pink)
          box(x + 2 + sweep, 6, 1, 9, white)
        }
        if (p === 4) spark(46, 8)
        break
      case 'resize':
        actor()
        screen(28 - sweep, 14 + 2 * sweep)
        box(31 - sweep, 10, 8 + 2 * sweep, 1, white)
        for (const d of [-1, 1]) {
          const x = 35 + d * (4 + sweep)
          for (const dy of [-3, 3]) line(x, 10, x - d * 3, 10 + dy, white)
        }
        hand(28 - sweep, 15)
        break
      case 'download': {
        actor()
        const y = [0, 2, 5, 8, 12, 14, 12, 12][p]
        parcel(24, y)
        hand(24, y + 8)
        if (y < 12) art(38, y, ['..bb..', '..bb..', '..bb..', 'bbbbbb', '.bbbb.', '..bb..'])
        else spark(37, y + 2)
        break
      }
      case 'upload':
        actor()
        box(27, 0, 14, 23, blue)
        box(29, 0, 10, 23, slate)
        for (const y of [1, 18]) box(25, y, 18, 3, violet)
        art(30, 15 - p * 2, ['.gggggg.', 'wwwwwwww', 'wbbbbbbw', 'wbbbbbbw', 'wwwwwwww', '.gggggg.'])
        hand(24, 18 + beat)
        if (p > 4) spark(44, 4, white)
        break
      case 'simulator':
      case 'installApp':
        actor()
        box(27, 1, 16, 22)
        box(28, 3, 14, 17, slate)
        box(33, 21, 4, 1, white)
        box(33, 2, 4, 1, blue)
        if (state === 'simulator') {
          art(31, 6, ['...mm...', '...mm...', '.m.mm.m.', 'm..mm..m', 'm......m', '.m....m.', '..mmmm..'])
          box(30, 16, 10, 2)
          box(31, 16, p + 1, 1, mint)
        } else {
          for (const x of [30, 36]) box(x, 14, 4, 4, x === 30 ? blue : pink)
          art(30, Math.min(p * 2, 8), ['.gg.', 'gwwg', 'gwwg', '.gg.'])
          if (p >= 5) spark(38, 9)
          hand(25, 11 + bob)
        }
        break
      case 'takeover': {
        actor()
        const x = 23 + sweep
        line(x + 4, 7, x + 8, 3, violet)
        line(x + 8, 3, 47, 3 + bob, violet)
        art(x, 6, ['..wwiww..', '.wwwiwww.', 'wwwwgwwww', 'wwwwgwwww', 'wwwwiwwww', 'iiiiiiiii',
          'wwwwwwwww', 'wbbbbbbbw', 'wbbbbbbbw', '.wbbbbbw.', '..wwwww..'])
        hand(x, 17)
        box(x, 17, 11, 2, white)
        break
      }
      case 'connect': {
        actor()
        const x = 23 + sweep
        box(18, 13, x - 18, 3, blue)
        box(x, 11, 7, 7, white)
        for (const y of [12, 16]) box(x + 7, y, 4, 1, gold)
        box(36, 10, 7, 9, violet)
        box(43, 13, 9, 3, pink)
        hand(x, 18)
        if (p === 4) spark(36, 7)
        break
      }
      case 'docker':
        actor()
        for (const [x, y, color] of [[21, 13, red], [36, 13, blue], [28, 6 - bob, gold]]) {
          box(x, y, 14, 7)
          box(x + 1, y + 1, 12, 5, color)
          for (let i = 3; i < 13; i += 3) box(x + i, y + 1, 1, 5, slate)
        }
        box(20, 20, 31, 2, violet)
        for (let x = 21; x < 49; x += 5) box(x + beat, 23, 3, 1, blue)
        line(35, 0, 35, 5 - bob, white)
        break
      case 'ssh':
        actor()
        for (let i = 0; i < 4; i++) {
          const d = 2 * i + beat
          box(22 + d, 2 + d, 29 - d * 2, 21 - d * 2, i % 2 ? blue : violet)
          box(23 + d, 3 + d, 27 - d * 2, 19 - d * 2)
        }
        art(32, 10, ['m......', '.m.....', '..m....', '.m.....', 'm..mmmm'])
        box(24 + p * 3, 17, 3, 1, gold)
        break
      case 'api':
        actor()
        box(20, 8, 32, 12, blue)
        box(20, 9, 32, 10, slate)
        for (const x of [21, 47]) box(x, 6, 3, 16, violet)
        art(23 + 2 * p, 10, ['wwwwwwwwwww', 'wbwwwwwwwbw', 'wwbwwwwwbww', 'wwwbwwwbwww',
          'wwwwbbbwwww', 'wwwbwwwbwww', 'wwbwwwwwbww', 'wwwwwwwwwww'])
        break
      case 'migrate':
        actor()
        for (const x of [21, 39]) {
          box(x, 9, 12, 14)
          for (const y of [10, 16]) {
            box(x + 1, y, 10, 5, violet)
            box(x + 4, y + 1, 4, 2, white)
          }
        }
        paper(23 + p * 3, 7 - sweep)
        break
      case 'backup':
      case 'restore': {
        actor()
        box(32, 4, 19, 19)
        box(33, 5, 17, 17, violet)
        box(35, 7, 13, 13, slate)
        box(37, 12, 9, 3)
        const t = state === 'backup' ? p : 7 - p
        const x = 20 + t * 2
        hand(x, 18)
        art(x, 9, ['bbbbbbbb.', 'bwwwwwbwb', 'bwwwwwbwb', 'bbbbbbbbb', 'bbiiiiibb', 'bbiwwbibb', 'bbiwwbibb', 'bbiwwbibb', 'bbbbbbbbb'])
        art(23, 3, state === 'backup' ? ['....m.', 'mmmmmm', '....m.'] : ['.g....', 'gggggg', '.g....'])
        break
      }
      case 'health':
        actor()
        for (const y of [5, 11, 17]) rack(y)
        line(16, 12, 22, 20, blue, 2)
        line(22, 20, 28, 20, blue, 2)
        line(28, 20, 34, 9 + sweep, blue, 2)
        hand(31, 9 + sweep)
        art(32, 7 + sweep, ['.www.', 'wbbbw', 'wbibw', 'wbbbw', '.www.'])
        break
      case 'monitor':
        actor()
        screen(22, 29)
        for (let i = 0; i < 25; i++) {
          const h = [0, 0, 1, 0, 0, -2, 5, -4, 0, 0, 1, 0][(i + p * 3) % 12]
          box(24 + i, 11 - Math.max(0, h), 1, 1 + Math.abs(h), mint)
        }
        art(25, 6, ['r.r', 'rrr', '.r.'])
        break
      case 'permissions':
        actor()
        hand(24, 10 + bob)
        art(24, 6 + bob, ['..wwww..', '.w....w.', 'w......w', 'w......w', '.w....w.', '..wwww..'])
        for (const i of [0, 1]) {
          const x = 26 + i * 5 + (i ? sweep : -bob)
          line(27 + i * 2, 11 + bob, x, 15, gold, 2)
          art(x, 14, ['gg...', 'gg...', 'gggg.', 'gg...', 'ggggg', 'gg...'])
        }
        spark(37 + bob, 8, white)
        break
      case 'scan':
        actor()
        box(24, 5, 23, 17)
        box(26, 7, 19, 13, blue)
        paper(31, 8)
        box(25, 7 + sweep * 2, 21, 1, red)
        box(27, 21, 3, 1, mint)
        hand(24, 17)
        break
      case 'provision': {
        actor()
        const level = Math.floor(p / 3)
        for (let i = 0; i < level; i++) rack(17 - i * 6)
        const y = 17 - level * 6 - (p === 7 ? 0 : [5, 2, 0][p % 3])
        rack(y)
        hand(29, y + 3)
        if (p % 3 === 2 || p === 7) spark(49, y + 1)
        break
      }
      case 'dns':
        actor()
        globe()
        for (const [x, y] of [[23, 5], [47, 3], [48, 19], [23, 21]]) {
          line(35, 11, x, y, slate)
          box(x - 2, y - 2, 5, 5, violet)
          box(x - 1, y - 1, 3, 3, white)
          spark(35 + Math.round((x - 35) * p / 8), 11 + Math.round((y - 11) * p / 8), gold)
        }
        break
      case 'publish':
        actor()
        parcel(28, 15)
        hand(27, 6 + sweep)
        art(28, 2 + sweep, ['...rrr...', '...rrr...', '..rrrrr..', '...rrr...', '.rrrrrrr.', 'rrrrrrrrr', 'iiiiiiiii'])
        if (p >= 4) {
          art(31, 15, ['.rrr.', 'rrwrr', 'rwwwr', 'rrwrr', '.rrr.'])
          spark(42, 13 - bob)
        }
        break
      case 'schedule': {
        actor()
        const x = 27 + beat
        art(x, 4, ['.ggg.......ggg.', 'ggggg.....ggggg', 'ggg..rrrrr..ggg', '...rrwwwwwrr...',
          '..rwwwwiwwwwr..', '.rwwwwwwwwwwwr.', '.rwwwwwwwwwwwr.', '.rwwwwwwwwwwwr.',
          '.rwiwwwiwwwiwr.', '.rwwwwwwwwwwwr.', '.rwwwwwwwwwwwr.', '.rwwwwwwwwwwwr.',
          '..rwwwwiwwwwr..', '...rrwwwwwrr...', '....irrrrri....', '...ii.....ii...'])
        line(x + 7, 12, x + 7, 9, ink)
        line(x + 7, 12, x + 7 + [0,2,3,2,0,-2,-3,-2][p], 12 + [-3,-2,0,2,3,2,0,-2][p], red)
        if (beat) {
          spark(24, 4)
          spark(46, 4)
        }
        break
      }
      default: return false
    }
    return true
  }
