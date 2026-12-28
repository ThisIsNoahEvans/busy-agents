  function craftScene(state, {
    box, art, spark, paper, parcel, phase, beat, bob, tick, still, actor, line,
    ink, mint, white, gold, red, blue, pink, violet
  }) {
    const slate = '#494469', wood = '#a45539', cork = '#d78b53'
    const swing = [0, 1, 3, 5, 6, 5, 3, 1][phase]
    const step = tick % 16
    function hand(x, y) {
      line(17, 18, x - 1, y, mint, 2)
      art(x - 2, y - 1, ['.ww.', 'wwww', '.ww.'])
    }
    function panel(x, y, w, h, color) {
      box(x, y, w, h)
      box(x + 1, y + 1, w - 2, h - 2, color)
    }
    function desk() {
      for (const x of [24, 45]) box(x, 17, 3, 7, wood)
      box(21, 14, 30, 3, wood)
      box(21, 14, 30, 1, cork)
    }
    function drawer(x, y, color) {
      panel(x, y, 18, 6, color)
      box(x + 6, y + 2, 6, 2, white)
      box(x + 7, y + 3, 4, 1, slate)
    }
    function block(x, y, color) {
      panel(x, y, 10, 6, color)
      box(x + 2, y + 1, 3, 1, white)
    }
    function check(x, y) {
      art(x, y, ['....m', 'm..mm', '.mmm.', '..m..'])
    }
    function board() {
      panel(23, 2, 27, 21, wood)
      box(25, 4, 23, 17, cork)
    }
    function note(x, y, color) {
      box(x, y, 8, 8, wood)
      box(x, y, 8, 7, color)
      box(x + 1, y + 2, 6, 1)
      box(x + 1, y + 4, 4, 1)
      box(x + 6, y + 6, 2, 2, white)
    }

    switch (state) {
      case 'plan': {
        actor()
        const x = 35 + Math.min(12, swing * 2)
        panel(23, 5, x - 20, 17, blue)
        for (let i = 26; i < x; i += 4) box(i, 7, 1, 13, violet)
        for (let y = 8; y < 21; y += 4) box(25, y, x - 25, 1, violet)
        box(28, 9, x - 29, 1, white)
        box(28, 9, 1, 9, white)
        box(28, 17, x - 29, 1, white)
        art(30, 10, ['..w..', '.w.w.', 'wwwww', '.w.w.', '.www.'])
        for (const edge of [22, x]) panel(edge, 4, 4, 19, white)
        hand(23, 16)
        break
      }
      case 'planUpdate': {
        actor()
        panel(25, 3, 19, 21, wood)
        box(27, 5, 15, 17, white)
        panel(30, 1, 9, 5, violet)
        const row = Math.min(2, Math.floor(phase / 2))
        for (let i = 0; i < 3; i++) {
          const y = 7 + i * 5
          panel(28, y, 4, 4, white)
          box(34, y + 2, 6 - i, 1, slate)
          if (i <= row) check(28, y)
        }
        hand(23, 11 + row * 5)
        line(23, 11 + row * 5, 29, 8 + row * 5, gold, 2)
        break
      }
      case 'planMode': {
        actor()
        art(1, 1 + bob, [
          '.......gggg.......','....gggwwggggg....','...ggggwwgggggg...',
          '..ggwggwwggggggg..','.ggwgggwwgggggggg.','.gggggggggggggggg.',
          'gggggggggggggggggggg','iiiiiiiiiiiiiiiiiiii'
        ])
        art(29, 8, ['....gg....','...gggg...','...wwww...','..gggggg..','..gggggg..',
          '.wwwwwwww.','.wwwwwwww.','gggggggggg','iiiiiiiiii'])
        box(26, 17, 16, 3, gold)
        hand(21, 8 + bob)
        spark(26, 4 + beat)
        break
      }
      case 'instructions':
      case 'docs': {
        actor()
        const manual = state === 'instructions'
        panel(21, 6, 29, 16, manual ? red : blue)
        for (const x of [23, 36]) {
          box(x, 5, 12, 15, white)
          for (let y = 8; y <= 17; y += 3) box(x + 2, y, 7 + y % 2, 1, slate)
        }
        if (manual) {
          box(24, 7, 10, 9, slate)
          art(25, 8, ['.w.w...','wwww...','.www...','...ww..','....ww.','.....ww'])
          hand(31, 10 + swing)
          box(33, 10 + swing, 10, 1, gold)
        } else {
          box(39, 17, 3, 6, red)
          const x = 45 - phase * 3
          box(x, 4, 3, 15, blue)
          box(x, 4, 1, 14, white)
          hand(22, 18)
        }
        break
      }
      case 'skill': {
        actor()
        const x = 26 + swing, y = 4 + bob
        line(23, 19, x + 3, y + 4, violet, 3)
        art(x, y, ['ww....ww','ww....ww','www..www','.wwwwww.','..wwww..','...ww...'])
        hand(25, 17)
        spark(x + 10, y + 1)
        if (phase < 4) spark(x - 3, y + 4, blue)
        break
      }
      case 'memoryRead':
      case 'directories': {
        actor()
        const filing = state === 'memoryRead'
        panel(30, 1, 20, 23, slate)
        const active = filing ? 1 : Math.floor(tick / 8) % 3
        for (let i = 0; i < 3; i++) {
          const y = 3 + i * 7, x = i === active ? 27 - swing : 31
          box(x, y, 49 - x, 5, filing ? violet : wood)
          drawer(x, y, filing ? blue : [gold, pink, mint][i])
          if (filing && i === active) {
            box(x + 2, y - 3 - bob, 13, 4 + bob, gold)
            box(x + 4, y - 4 - bob, 6, 2, white)
          }
        }
        hand(26 - swing, 6 + active * 7)
        break
      }
      case 'memorySave': {
        actor()
        box(24, 8, 22, 14, cork)
        box(25, 6, 9, 3, cork)
        paper(31, 1 + swing)
        panel(23, 11, 24, 12, gold)
        box(28, 14, 14, 5, white)
        box(30, 16, 6 + swing, 1)
        hand(23, 15)
        if (swing >= 5) spark(47, 7, mint)
        break
      }
      case 'discover': {
        actor()
        panel(25, 6, 23, 10, red)
        panel(31, 3, 11, 5, slate)
        box(27, 9, 19, 6, slate)
        for (let i = 0; i < 3; i++) {
          const x = 29 + i * 6, y = 9 - (i === Math.floor(tick / 8) % 3 ? swing : 0)
          box(x, y, 2, 16 - y, white)
          box(x - 1, y, 4, 4, [mint, gold, blue][i])
        }
        panel(23, 14, 27, 9, red)
        panel(34, 14, 5, 5, gold)
        hand(28 + 6 * (Math.floor(tick / 8) % 3), 11 - swing)
        break
      }
      case 'summarize': {
        actor()
        for (let i = 0; i < 3; i++) paper(23 + i * 5, 1 + (phase + i * 2) % 5)
        panel(21, 10, 24, 13, violet)
        box(24, 12, 17, 2)
        art(28, 15, ['wwwwwww','..www..','...w...','..www..'])
        box(42, 16, 7, 5, white)
        box(43, 18, 2 + bob, 1)
        hand(23, 17 + beat)
        break
      }
      case 'modelSwitch': {
        panel(1, 0, 24, 24, slate)
        actor(2)
        // Swap hats only while the curtains are closed.
        if (step >= 4 && step < 12) {
          art(6, 3, ['...bbbbbb...', '..bbbbbbbb..', '.bbbbbbbbbb.', 'bbbbbbbbbbbb'])
        } else {
          art(7, 3, ['g...gg...g', 'gg.gggg.gg', 'gggggggggg', 'gggrggrggg'])
        }
        const width = Math.min(11, 2 + swing * 2)
        for (const x of [2, 24 - width]) {
          box(x, 3, width, 20, violet)
          for (let i = 1; i < width; i += 4) box(x + i, 4, 1, 18, pink)
        }
        box(0, 1, 26, 2, gold)
        art(29, 6, ['......mm...','mmmmmmmmm..','......mm...','...........',
          '..bb.......','.bbbbbbbbbb','..bb.......'])
        spark(35, 18 - bob, step < 8 ? pink : gold)
        break
      }
      case 'resume': {
        actor()
        panel(24, 11, 22, 12, violet)
        box(26, 19, 19, 2, white)
        box(30, 13, 10, 4, white)
        for (let y = 12; y < 22; y += 3) box(23, y, 4, 1)
        hand(24 + swing * 2, 10)
        for (let i = 0; i < 4; i++) {
          const age = (phase + 2 * i) % 8
          box(32 + i * 3 + age, 9 - age, 2, 2, age < 4 ? white : blue)
        }
        break
      }
      case 'insight': {
        actor()
        const y = 5 - bob
        art(26, y, ['...ggggg...','.ggggggggg.','gggwwgggggg','ggwwggggggg','ggggggggggg',
          'gggwwwwwggg','.gggwgwggg.','..ggwgwgg..','...ggggg...','...wwwww...','...ddddd...',
          '...wwwww...','....ddd....'])
        for (const x of [21, 41]) spark(x, y + 2 + beat)
        if (!beat) spark(31, y - 2, white)
        hand(29, y + 13)
        break
      }
      case 'search': {
        actor()
        for (const x of [24, 33, 42]) paper(x, 8)
        const x = 24 + swing * 2, y = 4 + bob
        line(22, 20, x + 2, y + 8, gold, 3)
        art(x, y, ['...iiiii...','.iibbbbbii.','.ibwwbbbbi.','ibwwbbbbbbi','ibbbbbbbbbi',
          'ibdddddddbi','ibbbbbbbbbi','ibddddbbbbi','.ibbbbbbbi.','.iibbbbbii.','...iiiii...'])
        hand(22, 20)
        break
      }
      case 'references': {
        actor()
        board()
        paper(26, 5)
        paper(39, 10)
        const x = 32 + swing, y = 18 - swing
        line(29, 6, x, y, red, 2)
        line(x, y, 43, 11, red, 2)
        for (const [a, b] of [[29, 6], [43, 11]]) box(a, b, 2, 2)
        hand(x, y)
        break
      }
      case 'create':
      case 'logs': {
        actor()
        const receipt = state === 'logs'
        const x = receipt ? 27 : 22, w = receipt ? 16 : 26
        panel(x, 11, w, 12, receipt ? slate : blue)
        box(x + 2, 13, w - 4, 2)
        box(x + 3, 18, 3, 2, beat ? mint : gold)
        const top = receipt || still ? 1 : 10 - Math.min(9, step)
        box(x + 4, top, w - 8, 13 - top, white)
        for (let y = top + 1 + (receipt ? 2 - phase % 3 : 0); y < 13; y += 3)
          box(x + 5, y, w - 11 - (y % 3), 1, slate)
        if (receipt) {
          for (let i = 0; i < 4; i++) box(31 + 2 * i, 0, 1, 1, white)
          box(37, 18, 3, 2, red)
        } else {
          box(32, 18, 13, 2)
          if (step >= 9) spark(46, 5)
        }
        hand(x, 19)
        break
      }
      case 'rename': {
        actor()
        panel(21, 7, 15, 15, pink)
        panel(23, 9, 11, 5, slate)
        for (let i = 0; i < 3; i++) box(24 + i * 4, 16, 2, 2, white)
        const width = 6 + Math.min(10, step)
        box(35, 9, width, 6, white)
        for (let i = 1; i < width - 1; i += 3) box(35 + i, 10, 2, 2 + i % 2)
        hand(24 + phase % 3 * 4, 17 + beat)
        break
      }
      case 'move': {
        actor()
        parcel(39, 16)
        parcel(22 + Math.min(17, step * 2), [13, 10, 7, 5, 4, 4, 4, 4, 6, 8, 8, 8, 8, 8, 8, 8][step])
        hand(21 + (step < 10 ? step : 15 - step), 15 - swing)
        break
      }
      case 'patch': {
        actor()
        panel(23, 3, 24, 20, white)
        for (let i = 0; i < 5; i++) {
          box(34 + i % 2, 4 + i * 3, 1, 4, slate)
          if (i <= phase) line(31, 5 + i * 3, 38, 7 + i * 3, red)
        }
        const y = 6 + 3 * Math.min(4, phase)
        line(32, y, 24, y + 4, red)
        line(26, y - 4, 35, y, blue, 2)
        hand(26, y - 4)
        break
      }
      case 'refactor': {
        actor()
        block(24, 16, violet)
        block(37, 16, gold)
        const dx = Math.min(13, phase * 3)
        block(24 + dx, 9 - swing, step < 8 ? blue : pink)
        block(37 - dx, 9 + bob, step < 8 ? pink : blue)
        hand(23 + dx, 10 - swing)
        break
      }
      case 'format': {
        actor()
        const offset = Math.max(0, 5 - phase)
        for (let i = 0; i < 4; i++) {
          const x = 29 + (i % 2 ? offset : -offset), y = 4 + i * 4
          panel(x, y, 17, 7, white)
          box(x + 2, y + 2, 11, 1, slate)
        }
        box(26 - offset, 3, 2, 20, gold)
        hand(25 - offset, 14)
        break
      }
      case 'lint': {
        actor()
        const x = 26 + 2 * swing
        line(22, 5, x, 17, cork, 2)
        art(x - 2, 16, ['.rrrrr.','ggggggg','ggggggg','gwgwgwg','g.g.g.g'])
        hand(23 + swing, 11)
        for (let i = 0; i < 4; i++) box(Math.max(x + 5, 31 + i * 5), 21 - i % 3, 2, 2, violet)
        if (swing > 4) spark(47, 15 - beat)
        break
      }
      case 'types': {
        actor()
        panel(22, 13, 28, 10, slate)
        const shapes = [
          ['..b..','.bbb.','bbbbb','.bbb.','..b..'],
          ['ggggg','ggggg','ggggg','ggggg','ggggg'],
          ['..p..','.ppp.','.ppp.','ppppp','ppppp']
        ]
        const active = Math.floor(tick / 8) % 3
        shapes.forEach((rows, i) => {
          const x = 25 + i * 9
          art(x, 15, rows.map(row => row.replace(/[bgp]/g, 'i')))
          if (i === active) art(x, Math.min(15, 2 + phase * 3), rows)
        })
        hand(23 + active * 9, Math.min(17, 4 + phase * 3))
        break
      }
      case 'dependencies': {
        actor()
        const knot = Math.max(0, 6 - phase)
        for (let i = 0; i < 3; i++) {
          const color = [pink, blue, gold][i], y = 5 + i * 7
          const bend = (1 - i) * knot * 2
          line(23, y, 32, y + bend, color, 2)
          line(32, y + bend, 43, y, color, 2)
          panel(43, y - 1, 5, 4, color)
          for (const dy of [0, 2]) box(48, y + dy, 2, 1, white)
        }
        hand(24 + swing, 6 + knot * 2)
        break
      }
      case 'codegen': {
        actor()
        panel(20, 17, 31, 6, slate)
        for (let i = 0; i < 7; i++) box(22 + i * 4 + phase % 4, 19, 2, 2, blue)
        for (let i = 0; i < 3; i++) paper(20 + i * 10 + phase % 5, 7)
        panel(29, 1, 13, 5 + bob, violet)
        box(34, 5 + bob, 3, 4, gold)
        if (bob === 2) spark(38, 10)
        hand(21, 17)
        break
      }
      case 'server': {
        actor()
        panel(25, 1, 23, 23, slate)
        for (let i = 0; i < 3; i++) {
          const y = 3 + i * 7
          panel(27, y, 19, 6, violet)
          for (let j = 0; j < 4; j++) box(29 + j * 2, y + 2, 1, 2)
          box(39, y + 2, 2, 2, phase % 3 === i ? gold : mint)
          box(42, y + 2, 2, 2, beat ? blue : slate)
        }
        hand(25, 6 + phase % 3 * 7)
        break
      }
      case 'stopProcess': {
        actor()
        panel(39, 6, 11, 15, white)
        for (const y of [10, 15]) box(41, y, 2, 3)
        const x = still ? 21 : 31 - Math.min(10, phase * 2)
        line(19, 21, x, 13, slate, 3)
        for (const y of [10, 15]) box(x + 7, y, 4, 2, gold)
        panel(x, 8, 8, 11, red)
        hand(x, 15)
        if (phase === 2) spark(39, 12)
        break
      }
      case 'rollback': {
        actor()
        panel(22, 5, 27, 17, violet)
        panel(24, 7, 23, 10, slate)
        for (const x of [26, 39]) {
          art(x, 9, ['.wwww.','ww..ww','w....w','w....w','ww..ww','.wwww.'])
          box(x + [1, 2, 4, 5, 4, 3, 1, 0][phase], 9 + [0, 0, 1, 3, 5, 5, 4, 2][phase], 1, 1, red)
        }
        art(31, 17, ['...w...w','..ww..ww','.www.www','..ww..ww'])
        hand(22, 18 + beat)
        break
      }
      case 'branch': {
        actor()
        box(32, 10, 4, 13, wood)
        box(27, 22, 14, 2, cork)
        for (const side of [-1, 1]) {
          const x = 33 + side * (5 + bob)
          line(33, 16, x, 8 - bob, wood, 2)
          art(x - 4, 4 - bob, ['..mmmm..','.mmmmmm.','mmmwwmmm','mmmmmmmm','.mmmmmm.'])
          box(x, 7 - bob, 2, 2, side < 0 ? red : gold)
        }
        hand(24, 17)
        spark(44, 4 + beat)
        break
      }
      case 'worktree': {
        actor()
        desk()
        box(37, 9, 2, 5, white)
        box(35, 8, 6, 2, slate)
        const y = 2 + swing
        line(23, 15, 33, y, cork, 2)
        panel(31, y - 1, 8, 4, blue)
        hand(24, 14)
        if (swing >= 5) spark(42, 6)
        break
      }
      case 'clone': {
        actor()
        panel(22, 9, 20, 14, violet)
        box(23, 7, 18, 2, blue)
        box(24 + swing * 2, 7, 3, 2, white)
        panel(25, 14, 14, 7, slate)
        paper(27, 1)
        paper(37 + swing, 12)
        hand(23, 12 + beat)
        break
      }
      case 'pull': {
        actor()
        const x = 38 - Math.min(16, step * 2)
        parcel(x, 9 - beat)
        box(x - 1, 17, 14, 2, blue)
        for (const dx of [0, 8]) {
          panel(x + dx, 19, 4, 4, slate)
          box(x + dx + 1 + beat, 20, 1, 1, white)
        }
        if (step < 8) box(x + 11, 12, 3, 1, white)
        else check(28, 3)
        hand(21, 13)
        break
      }
      case 'rebase': {
        actor()
        block(23, 17, blue)
        block(38, 17, mint)
        for (let i = 0; i < 2; i++) {
          const t = Math.min(6, Math.max(0, step - i * 7))
          const x = 23 + Math.round(t * 2.5)
          const y = i ? [11, 7, 4, 2, 1, 3, 5][t] : [5, 3, 1, 1, 4, 8, 11][t]
          block(x, y, i ? pink : gold)
          if (i === Number(step >= 7)) hand(x - 1, y + 3)
        }
        break
      }
      case 'cherryPick': {
        actor()
        line(26, 5, 48, 2, wood, 2)
        art(34, 1, ['mmm....mmm','.mmm..mmm.','..mmmmmm..'])
        const x = 37 - swing, y = 4 + swing
        for (const dx of [-5, 3]) {
          line(x, y, x + dx, y + 8, mint)
          art(x + dx - 3, y + 7, ['.rrrr.','rwrrrr','rrrrrr','rrrrrr','.rrrr.'])
        }
        hand(x - 1, y)
        break
      }
      case 'stash':
      case 'unstash': {
        actor()
        const t = state === 'stash' ? phase : 7 - phase
        const x = 21 + Math.max(0, t - 3) * 3, y = 4 + Math.min(12, t * 3)
        parcel(x, y)
        hand(x, y + 3)
        desk()
        if (state === 'unstash') spark(36, 5 + beat)
        break
      }
      case 'issue': {
        actor()
        board()
        const y = 6 + bob
        panel(28, y, 15, 12, white)
        box(31, y + 3, 8, 1)
        box(31, y + 6, 6, 1)
        box(31, y + 8, 9, 1)
        box(34, y - 1, 3, 3, red)
        hand(26 + swing, 9 - bob)
        if (swing === 6) spark(39, 6)
        break
      }
      case 'comment': {
        actor()
        board()
        note(37, 6, blue)
        note(26 + swing, 13 - bob, gold)
        hand(25 + swing, 16 - bob)
        break
      }
      case 'resolve': {
        actor()
        board()
        for (let i = 0; i < 3; i++) {
          const t = Math.min(5, Math.max(0, step - i * 5))
          if (t < 5) note(40 - i * 7 - t * 2, 5 + i * 3 + t, [gold, pink, blue][i])
        }
        hand(39 - step, 9 + Math.floor(step / 2))
        if (step > 12) check(34, 10)
        break
      }
      case 'awaitReview': {
        actor()
        box(34, 15, 4, 9, wood)
        panel(25, 6, 22, 11, blue)
        panel(24, 7, 10, 10, slate)
        box(26, 10, 6, 1)
        line(40, 12, 40 + swing, 3 + swing, red, 2)
        box(40 + swing, 2 + swing, 5, 4, red)
        art(19 + bob, 11, ['wwwwwwww','wdbbbbdw','wwdbbdww','wwwddwww','wwwwwwww'])
        hand(21 + bob, 16)
        break
      }
      case 'approve':
      case 'sign': {
        actor()
        const wax = state === 'sign'
        panel(24, 11, 23, 12, white)
        if (wax) {
          line(25, 12, 35, 18, violet)
          line(35, 18, 45, 12, violet)
          art(32, 14, ['.rrrrr.','rrrgrrr','rrgggrr','rrrgrrr','.rrrrr.','.rr.rr.'])
        } else {
          box(27, 13, 7, 1, slate)
          box(27, 16, 4, 1, slate)
          panel(35, 13, 9, 8, slate)
          check(37, 15)
        }
        const x = wax ? 31 : 35, y = 1 + swing
        panel(x + 1, y, 7, 5, wax ? gold : mint)
        box(x + 3, y + 4, 3, 3, wood)
        panel(x, y + 6, 9, 4, wax ? red : mint)
        hand(x, y + 3)
        if (swing === 6) spark(x + 11, 13)
        break
      }
      case 'release': {
        actor()
        const y = 10 - bob
        panel(25, y, 19, 13, red)
        box(32, y, 5, 12, gold)
        panel(23, y - 2, 23, 5, pink)
        art(28, y - 6, ['.ggg.....ggg.','g...g...g...g','g....ggg....g','.ggggggggggg.','....ggggg....'])
        hand(24, y + 6)
        spark(47, 4 + swing, gold)
        spark(21, 7 - bob, mint)
        break
      }
      default: return false
    }
    return true
  }
