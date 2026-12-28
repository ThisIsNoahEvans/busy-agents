  function studioScene(state, {
    actor, art, box, line, paper, headphones, spark, tick, phase, beat, bob, still,
    ink, mint, white, light, gold, red, blue, pink, violet
  }) {
    const slate = '#494469', wood = '#ad6446'
    const step = tick % 16
    const colours = [blue, pink, gold, mint, violet]
    function reach(x, y, shoulder = 17) {
      line(shoulder, 17, x, y, mint, 2)
      art(x - 1, y - 1, ['.ww.', 'wwww', '.ww.'])
    }
    function panel(fill = white) {
      box(24, 2, 26, 20)
      box(25, 3, 24, 18, fill)
    }
    function keyboard() {
      box(18, 19, 22, 5)
      for (let i = 0; i < 7; i++) {
        box(19 + i * 3, 20, 2, 1, i === phase ? gold : white)
        box(19 + i * 3, 22, 2, 1, violet)
      }
      reach(20 + phase % 4, 18 + beat)
      reach(30 - phase % 3, 19 - beat)
    }
    function book(x, y, colour) {
      box(x, y, 13, 4, colour)
      box(x + 2, y + 1, 11, 2, white)
      box(x + 9, y + 1, 2, 3, gold)
    }
    function check(x, y) {
      line(x, y, x + 3, y + 3, mint, 2)
      line(x + 3, y + 3, x + 10, y - 4, mint, 2)
    }

    switch (state) {
      case 'document': {
        actor()
        const x = 29 - phase
        box(x, 2, 16, 12, white)
        for (let i = 0; i < 3; i++) box(x + 2, 4 + i * 3, i === 2 ? 2 + phase : 12, 1, slate)
        box(x - 2, 12, 20, 3)
        box(x - 4, 11, 2, 5, gold)
        box(21, 15, 20, 5, blue)
        art(27, 12, ['ww...ww', '.ww.ww.', '..www..'])
        keyboard()
        if (phase === 7) spark(44, 7)
        break
      }
      case 'presentation': {
        actor()
        box(34, 16, 2, 7, violet)
        box(29, 22, 12, 2)
        box(24, 3, 24, 14, white)
        box(23, 2, 26, 2, slate)
        box(27, 6, 7, 8, colours[Math.floor(tick / 8) % 5])
        for (let i = 0; i < 3; i++) box(36, 6 + i * 3, 9 - i * 2, 1, slate)
        box(18, 18, 11, 5, slate)
        box(26, 18, 4, 3, beat ? light : gold)
        line(28, 17, 33 + phase, 11, gold)
        box(33 + phase, 10, 2, 2, red)
        break
      }
      case 'chart':
        actor()
        panel(slate)
        for (let i = 0; i < 5; i++) {
          const height = Math.min([5,9,7,12,15][i], 2 + (still ? 15 : step))
          box(27 + i * 4, 19 - height, 3, height, colours[i])
        }
        box(26, 19, 22, 1, white)
        reach(24, 17 - bob)
        break
      case 'paint': {
        actor()
        for (const x of [23,46]) line(34, 1, x, 22, wood, 2)
        box(25, 4, 20, 14, white)
        box(23, 18, 24, 2, gold)
        box(38, 6, 4, 4, gold)
        for (let i = 0; i < 18; i++) {
          const h = 7 - Math.min(Math.abs(6 - i), Math.abs(14 - i) + 2)
          box(26 + i, 17 - h, 1, h, i < 11 ? mint : blue)
        }
        reach(22, 15 - bob)
        line(23, 15 - bob, 28 + phase, 9 - bob, wood)
        box(28 + phase, 8 - bob, 3, 2, blue)
        break
      }
      case 'design': {
        actor()
        panel(slate)
        box(27, 5, 20, 3, violet)
        box(27, 10, 7, 9, blue)
        box(36, 10, 10, 1, white)
        box(36, 12, 7, 1, white)
        const x = 36 - [0,2,4,6,6,4,2,0][phase]
        box(x, 15, 10, 4, pink)
        for (const dx of [-1,9]) for (const y of [14,18]) box(x + dx, y, 2, 2, white)
        art(x + 4, 17, ['wi..','wwi.','wwwi','wi..'])
        break
      }
      case 'figma':
        actor()
        for (let i = 0; i < 5; i++) {
          const x = 30 + i % 2 * 6, y = 3 + Math.floor(i / 2) * 6 - (phase === i ? 2 : 0)
          box(x + 1, y, 4, 6, colours[i])
          box(x, y + 1, 6, 4, colours[i])
          if (i !== 3) box(x + (i % 2 ? 0 : 3), y, 3, 6, colours[i])
        }
        spark(44, 13 - bob, white)
        break
      case 'diagram':
        actor()
        box(35, 6, 2, 13, white)
        box(26, 11, 20, 2, white)
        for (const x of [26,44]) box(x, 12, 2, 6, white)
        box(30, 2, 12, 5, violet)
        for (let i = 0; i < 3; i++) box(23 + i * 9, 17, 8, 5, colours[i])
        box(35 + (Math.floor(tick / 8) % 3 - 1) * Math.min(9, Math.max(0, phase - 2) * 3),
          [6,8,10,11,11,11,14,17][phase], 2, 2, gold)
        break
      case 'notes':
        actor()
        panel()
        box(28, 3, 1, 18, pink)
        for (let i = 0; i < 4; i++) {
          box(23, 5 + i * 4, 4, 2, violet)
          box(31, 6 + i * 4, i === 3 ? phase + 1 : 13 - i, 1, blue)
        }
        line(32 + phase, 17, 39 + phase, 10, gold, 2)
        box(32 + phase, 18, 2, 1)
        break
      case 'mailSearch': {
        actor()
        for (const x of [22,37]) {
          box(x, 16, 14, 7, slate)
          box(x + 3, 18, 8, 2, x === 22 ? blue : pink)
        }
        const x = 31 + (step < 8 ? -1 : 1) * phase
        art(x, 3 + phase * 2, ['wwwwwwwwww','wbwwwwwwbw','wwbwwwwbww','wwwbbbbwww','wwwwwwwwww','wwwwwwwwww'])
        art(23, 5 + bob, ['.gggg.','g....g','g....g','g....g','.gggg.','.....g','......g'])
        reach(29, 12 + bob)
        break
      }
      case 'message': {
        actor()
        const x = 20 + phase * 3, y = [13,11,8,6,4,3,3,4][phase]
        reach(20, 15 - bob)
        for (let i = 1; i <= phase; i++) box(x - i * 3, y + 5 + i, 2, 1, blue)
        art(x, y, ['.........ww','......wwww.','...wwwwww..','wwwwwwbb...','..bbbwww...','...b.ww....','...b..w....'])
        break
      }
      case 'webpage':
        actor()
        box(19, 7 + beat, 27, 16, slate)
        for (const x of [18,33]) {
          const y = 5 + (x === 18 ? beat : 1 - beat)
          box(x, y, 14, 16, white)
          box(x + 1, y + 1, 12, 3, ink)
          box(x + 1, y + 5, 5, 6, x === 18 ? blue : pink)
          for (let i = 0; i < 5; i++) box(x + (i < 3 ? 7 : 1), y + 5 + i * 2, i < 3 ? 6 : 12, 1, slate)
        }
        reach(18, 16 + beat)
        break
      case 'research':
        actor()
        for (let i = 0; i < 4; i++) {
          book(35 + i % 2, 19 - i * 4, colours[i])
          if (i < 2) book(21 - i, 19 - i * 4, colours[i + 2])
        }
        book(21 + phase * 2, [11,8,5,2,1,1,2,3][phase], violet)
        reach(21 + phase, 14 - bob * 2)
        break
      case 'citations':
        actor()
        for (const x of [22,37]) {
          book(x, 19, violet)
          book(x, 15, blue)
          book(x, 11, pink)
        }
        line(27, 10, 31, 5, white)
        box(31, 5, 9, 1, white)
        line(39, 5, 43, 10, white)
        spark(28 + phase * 2, [9,6,5,5,5,5,6,9][phase])
        break
      case 'transcribe':
        actor()
        headphones()
        for (let i = 0; i < 11; i++) {
          const h = [1,3,6,2,4,0,1,2][(i + phase) % 8]
          box(25 + i * 2, 9 - h, 1, 1 + h * 2, i === 5 ? white : blue)
        }
        keyboard()
        break
      case 'render': {
        actor()
        // Project two horizontal squares, rotating around their common axis.
        const corners = []
        for (let i = 0; i < 4; i++) {
          const angle = (step + i * 4 + 1) * Math.PI / 8
          corners.push([36 + Math.round(10 * Math.cos(angle)), 7 + Math.round(4 * Math.sin(angle))])
        }
        for (const [i, [x, y]] of corners.entries()) {
          const [u, v] = corners[(i + 1) % 4]
          line(x, y, x, y + 10, violet)
          line(x, y, u, v, light)
          line(x, y + 10, u, v + 10, blue)
        }
        spark(...corners[0])
        break
      }
      case 'data':
        actor()
        for (let i = 0; i < 3; i++) {
          const x = 24 + 9 * i, age = (phase + 3 * i) % 8
          box(x, 20, 8, 3, colours[i])
          for (const y of [15, 3 + age * 2]) {
            const left = y === 15 ? x + 2 : x + 2 + (1 - i) * Math.max(0, 8 - age * 2)
            box(left, y + 1, 4, 2, colours[i])
            box(left + 1, y, 2, 4, colours[i])
            box(left + 1, y + 1, 1, 1, white)
          }
        }
        break
      case 'notebook':
        actor()
        paper(19, 12)
        art(30, 5, [
          '....wwwwww....','.....w..w.....','.....w..w.....','.....w..w.....',
          '.....w..w.....','....w....w....','...w......w...','..wmmmmmmmmw..',
          '.wmmmmmmmmmmw.','wmmwwmmmmmmmmw','wmwmmmmmmmmmmw','wmmmmmmmmmmmmw',
          'wmmmmmmmmmmmmw','.wwwwwwwwwwww.'
        ])
        box(28, 19, 18, 3, slate)
        box(42, 20, 2, 1, beat ? red : gold)
        for (let i = 0; i < 3; i++) box(35 + i, 1 + (phase + i * 5) % 14, 2, 2, blue)
        break
      case 'repeatedFail': {
        const slam = still ? 5 : [0,0,1,3,5,5,3,1][phase]
        actor(4, slam)
        box(5, 18, 36, 3, wood)
        for (const x of [7,37]) box(x, 21, 3, 3, slate)
        box(25, 6, 14, 12)
        art(28, 8, ['rr....rr','.rr..rr.','..rrrr..','...rr...','..rrrr..','.rr..rr.','rr....rr'])
        if (slam === 5) {
          spark(4, 15)
          spark(22, 16, red)
        }
        break
      }
      case 'rethink': {
        actor()
        box(36, 14, 13, 2, violet)
        box(37, 16, 11, 7, slate)
        for (let x = 39; x <= 45; x += 3) box(x, 17, 1, 5, violet)
        if (phase < 2) paper(21, 9)
        else art(23 + (phase - 2) * 3, [0,0,9,5,3,4,8,13][phase], ['.www.','wwbww','wbwww','.wwb.'])
        reach(21 + bob, 16 - bob * 2)
        break
      }
      case 'loop': {
        const angle = step * Math.PI / 8
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8
          box(25 + Math.round(15 * Math.cos(a)), 20 + Math.round(3 * Math.sin(a)), 2, 1, blue)
        }
        art(24, 15, ['..b.','...b','bbbb','...b','..b.'])
        const x = 15 + Math.round(14 * Math.cos(angle)), y = -3 + Math.round(3 * Math.sin(angle))
        actor(x, y - beat)
        box(x + 5 + beat * 8, 22 + y, 4, 2, white)
        break
      }
      case 'rapidEdit':
        actor()
        for (let i = 0; i < 6; i++) {
          const h = [7,14,8,10,5,12,9,6][(phase + i * 3) % 8]
          box(22 + 3 * i, 20 - h, 3, h, red)
          box(23 + 3 * i, 17 - h, 1, 4, red)
          box(23 + 3 * i, 24 - h, 2, h - 4, gold)
        }
        keyboard()
        break
      case 'hugeFile':
        actor()
        box(24, 2, 22, 4, gold)
        box(26, 4, 18, 16, white)
        for (let i = 0; i < 4; i++) box(28, 5 + i * 4 + phase % 4, 14 - i * 2, 1, slate)
        box(24, 19, 22, 4, gold)
        box(25, 20, 19, 1, white)
        reach(24, 18 - bob)
        break
      case 'manyFiles':
        actor()
        for (let i = 0; i < 6; i++) {
          const x = 19 + i * 2, y = 21 - i * 3
          box(x, y, 32 - i * 4, 3, violet)
          box(x + i % 2, y, 31 - i * 4, 2, white)
          box(x + 2, y, 3, 2, colours[i % 5])
        }
        art(29 + bob, phase, ['wwwwwwwww','wdddddwww','wwwwwwwww'])
        break
      case 'slow': {
        actor()
        reach(40, 16)
        box(27, 3, 6, 21, wood)
        box(24, 7, 12, 12, gold)
        box(25, 8, 10, 10, white)
        line(30, 13, 27, 11, ink)
        const a = step * Math.PI / 8
        line(30, 13, 30 + Math.round(4 * Math.sin(a)), 13 - Math.round(4 * Math.cos(a)), red)
        break
      }
      case 'background':
        actor(0, 0, 0)
        panel()
        box(26, 4, 22, 8, pink)
        for (let i = 0; i < 4; i++) {
          const h = 1 + Math.floor(((step + i * 5) % 16) / 3)
          box(27 + i * 6, 12, 2, h, pink)
        }
        box(20, 17, 10, 6, slate)
        box(19, 16, 12, 2, pink)
        line(24, 16, 21, 10, wood, 2)
        break
      case 'denied':
        actor()
        box(26, 1, 21, 23, wood)
        box(28, 3, 17, 21, slate)
        box(30, 5, 13, 6, ink)
        box(30, 13, 13, 9, ink)
        art(28 + beat, 9, ['..gggg..','.gg..gg.','.g....g.','rrrrrrrr','rrriirrr','rrriirrr','rrrrrrrr'])
        reach(27 + beat, 14)
        break
      case 'unavailable':
        actor()
        box(24, 5 - bob, 23, 10, red)
        box(26, 7 - bob, 19, 8, slate)
        box(22, 13, 27, 10, red)
        box(23, 13, 25, 4)
        box(33, 18, 5, 3, gold)
        art(29 + phase, 10 - bob, ['.ww.','w..w','.ww.'])
        reach(23, 13 - bob)
        break
      case 'timeout': {
        actor()
        const broken = step >= 12 || still
        box(26, 2, 19, 2, wood)
        box(26, 21, 19, 2, wood)
        for (const sign of [-1,1]) {
          line(35 + sign * 7, 4, 35 + sign, 12, light)
          line(35 + sign, 12, 35 + sign * 7, 20, light)
          if (broken) spark(35 + sign * (9 + beat), 12 - bob, red)
        }
        const sand = broken ? 6 : Math.floor(step / 2)
        for (let i = 0; i < 6; i++) {
          const w = 6 - i
          box(35 - w, i < sand ? 20 - i : 5 + i, w * 2 + 1, 1, gold)
        }
        if (broken) {
          art(31, 6, ['r.......','rr......','.rr.....','..rr....','.rr.....','..rr....','...rr...','....rr..','.....rr.','....rr..','.....rr.','......rr'])
          box(42, 20, 6 + beat, 1, gold)
        } else box(35, 11 + phase, 1, 2, gold)
        break
      }
      case 'contextOverflow':
        actor()
        box(22, 11, 20, 12, violet)
        for (let i = 0; i < 4; i++) paper(21 + 5 * i, 4 + (i % 2) * 2)
        box(21, 13, 22, 10, gold)
        box(26, 16, 12, 4, white)
        paper(36 + phase, 2 * phase)
        paper(16 - phase, 7 + phase)
        break
      case 'lowUsage':
        actor()
        box(23, 7, 24, 12, white)
        box(47, 10, 3, 6, white)
        box(24, 8, 22, 10)
        for (let i = 0; i < (still ? 1 : Math.max(1, 5 - Math.floor(step / 3))); i++)
          box(26 + i * 4, 10, 3, 6, i ? gold : red)
        if (beat || still) art(32, 1, ['rr','rr','rr','..','rr'])
        break
      case 'interrupted':
        actor(0, 0, 0)
        for (const x of [0,22]) box(x, 4, 2, 19, blue)
        for (const y of [3,22]) box(0, y, 24, 2, light)
        art(3, 5, ['bbbbb....bbb','bbb......bb.','bb.......b..','b...........'])
        spark(3 + phase * 2, 4, white)
        for (const x of [29,37]) box(x, 7, 5, 13, blue)
        break
      case 'clarified':
        actor()
        art(27, 4 - bob, [
          '....ggggg....','..ggggggggg..','.ggwwwgggggg.','ggwwggggggggg',
          'ggwgggggggggg','ggggggggggggg','.gggwgggwggg.','.ggggwgwgggg.',
          '..ggggwgggg..','...gggwggg...','...gggwggg...','...wwwwwww...',
          '...vvvvvvv...','...wwwwwww...','.....vvv.....'
        ])
        for (const x of [23,43]) spark(x, 8 - bob, beat ? light : gold)
        reach(27, 19 - bob)
        break
      case 'recovered': {
        actor()
        const x = [21,18,14,9,6,9,14,18][phase]
        art(21, 3 + phase, ['.b.','.b.','bbb','bwb'])
        reach(x, 9)
        box(x - 3, 6, 7, 4, white)
        box(x - 3, 7, 7, 1, blue)
        check(30, 14)
        break
      }
      case 'finallyPass':
        box(5, 10, 3, 12, wood)
        for (const x of [7,21]) box(x, 19, 2, 5, wood)
        actor(3, -[1,3,5,6,5,3,1,0][phase])
        box(5, 18, 21, 3, pink)
        check(32, 12 - bob)
        for (let i = 0; i < 5; i++) box(25 + i * 5, 1 + (phase * 2 + i * 7) % 20, 2, 2, colours[i])
        break
      case 'longDone': {
        const slump = still ? 6 : Math.min(6, step)
        box(1, 13, 29, 10, violet)
        actor(2 + slump, slump)
        box(1, 18, 30, 5, pink)
        box(1, 15, 6, 8, violet)
        box(26, 15, 6, 8, violet)
        check(36, 16)
        if (slump === 6) art(26 + bob, 4 - bob, ['..www..','wwwwww.','..wwwww','...www.'])
        break
      }
      default: return false
    }
    return true
  }
