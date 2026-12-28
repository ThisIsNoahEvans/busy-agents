  // The actor and props share the 52 × 24 scratch canvas. Keep movement on
  // whole pixels, including the ends of the arms that follow moving tools.
  function toolScene(state, {
    box, art, spark, paper, parcel, tick, phase, beat, bob, ink, mint, white,
    light, gold, red, blue, pink, violet, profile, baseSprite, spriteContext, ms, still
  }) {
    const slate = '#494469', wood = '#a45539'
    const step = tick % 16
    function actor(x = 0, y = 0) {
      spriteContext.save()
      spriteContext.translate(x, y)
      baseSprite('idle', ms, profile)
      spriteContext.restore()
    }
    function stroke(x, y, endX, endY, color, width = 1) {
      const dx = endX - x, dy = endY - y
      const n = Math.max(Math.abs(dx), Math.abs(dy), 1)
      for (let i = 0; i <= n; i++)
        box(x + Math.round(dx * i / n), y + Math.round(dy * i / n), width, width, color)
    }
    function hand(x, y, shoulder = 17, height = 18) {
      stroke(shoulder, height, x - 1, y, mint, 2)
      art(x - 2, y - 1, ['.ww.', 'wwww', '.ww.'])
    }

    switch (state) {
      case 'browser': {
        actor()
        box(17, 22, 31, 2)
        box(34, 18, 5, 4, slate)
        box(30, 21, 13, 1, violet)
        box(25, 3, 23, 16)
        box(26, 4, 21, 13, slate)
        art(26, 4, ['rrrrrrvvvvvvvvvvvvvvv', 'rwrgrvwwwwwwwwwwwwwvv', 'vvvvvvvvvvvvvvvvvvvvv'])
        box(28, 9, 6, 6, blue)
        box(36, 9, 8, 1, light)
        box(36, 11, 5, 1, light)
        box(36, 13, 8, 3, phase === 4 ? gold : mint)
        const x = [29,31,34,37,39,39,36,32][phase]
        const y = [8,8,9,11,13,12,10,9][phase]
        art(x, y, ['wi...', 'wwi..', 'wwwi.', 'wwwwi', 'wiwii', '..iw.'])
        box(19, 20, 6, 2, violet)
        hand(20 + Math.floor((x - 29) / 4), 19 + (phase === 4 ? 1 : 0))
        break
      }
      case 'device': {
        actor(1)
        // Scroll the app tiles under the bezel while the finger swipes up.
        box(21, 4, 14, 18)
        box(22, 3, 12, 20)
        box(22, 5, 12, 15, violet)
        box(23, 6, 10, 13, slate)
        box(26, 4, 4, 1, blue)
        box(26, 20, 4, 1, light)
        const scroll = [0,0,0,0,1,3,5,5][phase]
        for (let i = 0; i < 4; i++) {
          const y = 7 + i * 5 - scroll
          if (y < 6 || y > 16) continue
          box(24, y, 3, 3, [blue, mint, pink, gold][(i + Math.floor(tick / 8)) % 4])
          box(28, y, 4, 1, white)
          box(28, y + 2, 2, 1, violet)
        }
        art(33, 13, ['.mm', 'www', '.mm', 'www', '.mm'])
        const x = [23,26,23,25,26,26,26,23][phase]
        const y = [17,13,17,17,15,12,9,13][phase]
        if (phase === 1) spark(x, y, gold)
        if (phase === 5 || phase === 6) box(x, y + 2, 1, 4, light)
        hand(x - 2, y + 2)
        box(x - 1, y, 2, 3, white)
        break
      }
      case 'screenshot': {
        actor()
        box(18, 12, 18, 10)
        box(19, 13, 16, 8, slate)
        box(19, 11, 4, 2, step === 2 ? red : gold)
        art(23, 9, ['..wwwww..', '.wwdddww.', 'wwwdddwww', 'wwwwwwwww'])
        art(22, 12, [
          '..wwwww..', '.wwiiiww.', 'wwibbbiww', 'wibwwbbiw', 'wibwibbiw',
          'wibbdbbiw', 'wwibbbiww', '.wwiiiww.', '..wwwww..'
        ])
        if (step === 1 || step === 2) box(25, 15, 3, 3, step === 1 ? ink : light)
        box(32, 13, 3, 2, red)
        hand(19, step < 4 ? 12 - Math.abs(2 - step) : 10)
        art(30, 7, ['iiiiiii', 'iwwwwwi', 'iwwwwwi', 'iiiiiii', '..dd...'])
        if (step === 2 || still) {
          spark(33, 6, white)
          box(33, 1, 1, 10, white)
          box(28, 6, 11, 1, white)
          for (const dx of [-1, 1]) {
            stroke(33 + dx * 2, 4, 33 + dx * 4, 2, gold)
            stroke(33 + dx * 2, 8, 33 + dx * 4, 10, gold)
          }
        } else if (step === 3) {
          spark(40, 4, gold)
          spark(26, 5, white)
        }
        break
      }
      case 'video': {
        // Sit behind the canvas seat, with the chair's crossed feet visible.
        for (const x of [2, 19]) box(x, 8, 2, 10, gold)
        box(3, 9, 16, 5, red)
        actor(0, -4)
        box(2, 17, 19, 2, red)
        stroke(4, 19, 17, 22, gold, 2)
        stroke(17, 19, 4, 22, gold, 2)
        box(21, 13, 15, 10)
        box(22, 16, 13, 6, slate)
        box(23, 17, 10, 1, white)
        box(23, 19, 3, 2, gold)
        box(27, 19, 6, 1, white)
        const lift = [5,5,3,0,0,1,3,4][phase]
        for (let i = 0; i < 14; i++) {
          box(22 + i, 13, 1, 2, i % 4 < 2 ? white : ink)
          box(22 + i, 11 - Math.round(lift * i / 13), 1, 2, i % 4 < 2 ? ink : white)
        }
        if (phase === 3) spark(36, 9, gold)
        hand(22, 15, 17, 14)
        art(37, 11, [
          '...vvvvvv...', '..vwwwwwwv..', '.vwwwwwwwwv.', 'vwwwwwwwwwwv',
          'vwwwwwwwwwwv', 'vwwwwiiwwwwv', 'vwwwwiiwwwwv', 'vwwwwwwwwwwv',
          'vwwwwwwwwwwv', '.vwwwwwwwwv.', '..vwwwwwwv..', '...vvvvvv...'
        ])
        const offset = [0,1,2,3,3,3,2,1,0,-1,-2,-3,-3,-3,-2,-1]
        for (let i = 0; i < 4; i++) {
          const a = (i * 4 + phase) % 16
          box(42 + offset[a], 16 + offset[(a + 4) % 16], 2, 2, slate)
        }
        box(42, 22, 9, 1, violet)
        break
      }
      case 'pdf': {
        actor()
        box(21, 10, 23, 13, red)
        for (const x of [22, 33]) {
          box(x, 8, 10, 13, blue)
          paper(x + 1, 7)
          box(x + 1, 17, 8, 3, white)
          box(x + 2, 18, 5, 1, slate)
        }
        const edge = [42,40,37,34,32,29,25,22][phase]
        const fold = [0,2,4,5,5,4,2,0][phase]
        const start = Math.min(32, edge)
        box(start, 8 - fold, Math.abs(edge - 32) + 1, 12, white)
        box(edge, 8 - fold, 1, 12, light)
        if (fold) stroke(edge, 19 - fold, 32, 20, blue)
        if (phase < 2 || phase > 5)
          for (let i = 0; i < 3; i++) box(start + 2, 11 + i * 2 - fold, 4, 1, slate)
        art(19, 3, [
          'rrrrrrrrrrrrr', 'rwwwrwwrrwwwr', 'rwrwrwrwrwrrr', 'rwwwrwrwrwwrr',
          'rwrrrwrwrwrrr', 'rwrrrwwrrwrrr', 'rrrrrrrrrrrrr'
        ])
        hand(22 + bob, 19 - bob)
        break
      }
      case 'spreadsheet': {
        actor()
        box(30, 5, 19, 17)
        box(31, 6, 17, 15, slate)
        box(31, 6, 17, 2, mint)
        for (const y of [10, 14, 18]) box(31, y, 17, 1, ink)
        for (let i = 0; i < 4; i++) {
          const h = [3,5,8,11,10,7,6,4][(phase + i * 2) % 8]
          box(32 + 4 * i, 20 - h, 3, h, [gold, mint, blue, pink][i])
        }
        box(18, 8, 12, 15)
        box(19, 9, 10, 13, violet)
        box(20, 10, 8, 3, light)
        for (let i = 0; i < 3; i++) {
          box(26 - 2 * i, 11, 1, 1 + ((phase >> i) & 1))
          for (let j = 0; j < 3; j++)
            box(20 + j * 3, 14 + i * 3, 2, 2, j === 2 ? gold : ink)
        }
        hand(20 + (phase % 3) * 3, 20 - (phase % 2) * 3)
        break
      }
      case 'image': {
        const approach = [5,5,5,5,5,5,5,5,5,4,2,0,0,0,1,3][step]
        actor(approach, approach % 2 - 1)
        stroke(36, 15, 31, 22, gold, 2)
        stroke(39, 15, 44, 22, gold, 2)
        box(36, 1, 4, 4, gold)
        box(28, 17, 20, 2, gold)
        box(29, 3, 18, 14, white)
        box(30, 4, 16, 12, blue)
        art(30, 5, [
          '...........ggg..', '..........ggggg.', '....w......ggg..', '...www..........',
          '..vvvwv....v....', '.vvvvvvv..vvv...', 'vvvvvvvvvvvvvv..', 'vvvvvvvvvvvvvvv.',
          'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm'
        ])
        const flowers = [[31,13],[33,14],[35,13],[37,14]]
        const count = Math.min(4, 1 + Math.floor(step / 2))
        for (let i = 0; i < count; i++) box(...flowers[i], 2, 2, pink)
        const [x, y] = flowers[count - 1]
        const painting = step < 9
        const grip = painting ? x - 6 : 21 + approach
        const tip = painting ? x : grip + 2
        const top = painting ? y - beat : 10
        stroke(grip - 2, 20, tip, top, wood, 2)
        box(tip, top, 2, 2, pink)
        hand(grip, 18, 17 + approach)
        break
      }
      case 'web': {
        actor()
        // Wrap a strip of continents around the visible latitudes of the globe.
        box(32, 17, 3, 5, gold)
        box(27, 22, 13, 2, gold)
        stroke(25, 18, 41, 2, gold, 2)
        const land = [
          '......mmm..........mm.....', '....mmmmm....mmmmmmmmm....',
          '..mmmmmmmm..mmmmmmmmmmm...', '..mmmmmm.....mmmm..mmmm...',
          '....mmm......mmmmm..mm....', '.....mm.....mmmmmm........',
          '......mmm...mmmmmmm...m...', '......mmmm....mmmm....mm..',
          '.......mmmm...mmm.........', '.......mmm....mmm...mmm...',
          '.......mm......m...mmmmm..', '.......m.............mm...'
        ]
        for (let i = 0; i < 16; i++) {
          const radius = [3,5,6,7,7,8,8,8,8,8,8,7,7,6,5,3][i]
          box(34 - radius, 3 + i, radius * 2, 1, '#518bde')
          const row = land[i - 2]
          if (!row) continue
          for (let j = 0; j < radius * 2; j++)
            if (row[(j + 8 - radius + tick) % row.length] === 'm')
              box(34 - radius + j, 3 + i, 1, 1, mint)
        }
        art(28, 5, ['..ww', '.w..', 'w...', 'w...'])
        hand(26, 14 - bob * 2)
        break
      }
      case 'database': {
        actor()
        box(31, 3, 16, 21)
        box(32, 4, 14, 18, slate)
        for (const y of [4,10,16]) {
          box(32, y, 13, 5, violet)
          box(36, y + 1, 5, 2, white)
          box(37, y + 3, 3, 1)
        }
        const pull = [1,4,8,10,10,10,8,4][phase]
        const lift = [0,0,1,4,8,9,6,2][phase]
        box(32, 10, 13, 5)
        box(32 - pull, 11, 12, 5, wood)
        box(33 - pull, 10, 10, 4, gold)
        box(34 - pull, 9, 4, 2, gold)
        if (lift) paper(35 - pull, 12 - lift)
        box(32 - pull, 13, 13, 5)
        box(33 - pull, 13, 11, 4, violet)
        box(36 - pull, 14, 5, 1, white)
        box(37 - pull, 15, 3, 1)
        hand(lift ? 35 - pull : 32 - pull, lift ? 13 - lift : 15)
        break
      }
      case 'auth': {
        actor()
        box(25, 4, 20, 19)
        box(26, 5, 18, 17, violet)
        box(28, 7, 14, 13)
        const open = [0,0,0,0,0,0,0,3,8,14,14,14,14,8,3,0][step]
        // Gold bars appear as the door swings back on its right hinge.
        for (const x of [29,35]) art(x, 16, ['.gggg.', 'gwwggg', 'gggggg'])
        art(32, 13, ['.gggg.', 'gwwggg', 'gggggg'])
        if (open) spark(32 + beat * 4, 10, gold)
        box(28 + open, 6, 15 - Math.floor(open / 2), 15, slate)
        for (const y of [7,17]) box(42, y, 3, 3, blue)
        if (open < 8) {
          const x = 34 + open
          art(x - 4, 9, [
            '..wwwww..', '.wwdddww.', 'wwddddddw', 'wdddddddw', 'wdddgdddw',
            'wdddddddw', 'wwddddddw', '.wwdddww.', '..wwwww..'
          ])
          const turn = [0,1,2,3,2,1,0,0][phase]
          for (const sign of [-1,1]) {
            stroke(x, 13, x + sign * (3 - turn), 13 + sign * turn, gold)
            stroke(x, 13, x + sign * turn, 13 - sign * (3 - turn), gold)
          }
          hand(x - 4, 13 + turn)
        } else hand(26, 16 - bob)
        break
      }
      case 'install': {
        actor()
        parcel(38, 16)
        parcel(39, 8)
        const lift = [0,2,5,8,10,10,7,3][phase]
        box(23, 14, 13, 8, wood)
        art(26, 13 - lift, [
          '.w.w.w.', 'mmmmmmm', 'miiiiim', 'mibbbim',
          'miiiiim', 'mmmmmmm', '.w.w.w.'
        ])
        box(23, 16, 13, 7, gold)
        box(28, 16, 3, 4, white)
        box(24, 21, 4, 1, wood)
        art(19, 12, ['ggg.............ggg', '.ggg...........ggg.', '..ggg.........ggg..', '...ggg.......ggg...'])
        hand(25, 16 - lift)
        if (lift === 10) spark(35, 4 + beat, white)
        break
      }
      case 'build': {
        actor()
        // Ribbed hard hat and a hammer pivoting around the raised glove.
        art(1, 3, [
          '........ggggg........', '.....ggggwwwgggg.....', '...gggwggwwwgggwgg...',
          '..ggggwggwwwgggwggg..', '..ggggwggwwwgggwggg..', '.ggggggggggggggggggg.',
          'ggggggggggggggggggggg', 'wwwwwwwwwwwwwwwwwwwww'
        ])
        for (let row = 0; row < 3; row++) {
          const start = 28 + row % 2 * 3
          for (let j = 0; j < 3; j++) {
            box(start + j * 7, 13 + row * 4, 6, 3, row === j ? pink : red)
            box(start + j * 7, 15 + row * 4, 6, 1, wood)
          }
        }
        const x = [23,24,27,30,31,30,27,24][phase]
        const y = [4,4,5,8,11,9,6,4][phase]
        box(30, phase === 4 ? 12 : 10, 3, 1, white)
        box(31, 11, 1, 2, white)
        stroke(21, 16, x, y, gold, 2)
        if (y < 6) art(x - 3, y - 2, ['.wwwwwww', 'wwddddww', 'w.ddddww', '...dd...'])
        else if (y < 9) art(x - 2, y - 3, ['.ww....', 'wwdw...', '.wddw..', '..wddw.', '...wdww', '....ww.'])
        else art(x - 2, y - 5, ['wwww', 'wddw', '.ddw', '.ddw', 'wwww', 'wwww'])
        hand(22, 14 + (phase === 4 ? 1 : 0))
        if (phase === 4) {
          spark(36, 9, gold)
          box(34, 5, 1, 3, gold)
        }
        break
      }
      case 'deploy': {
        actor()
        box(19, 19, 10, 5, slate)
        box(19, 18, 10, 2, violet)
        box(22, 16, 4, 2, red)
        hand(23, step < 4 ? 12 + step : 16)
        box(31, 22, 17, 2)
        box(33, 21, 13, 1, violet)
        if (step < 13) {
          const y = [7,7,7,7,7,7,7,6,5,4,3,2,0][step]
          const x = 34 + (step > 3 && step < 7 ? beat : 0)
          if (step >= 3) {
            box(x + 3, y + 13, 5, 2 + beat, red)
            box(x + 4, y + 13, 3, 3 + beat, gold)
            box(x + 5, y + 14, 1, 2 + beat, white)
          }
          art(x, y, [
            '.....r.....', '....rrr....', '...rrrrr...', '...wwwww...', '..wwwwwww..',
            '..wwiiiww..', '..wibwbiw..', '..wibbbiw..', '..wwiiiww..',
            '.rwwwwwwwr.', 'rrwwwwwwwrr', 'rrwwwwwwwrr', 'rr.iiiii.rr', 'r.........r'
          ])
        }
        if (step >= 5) {
          const drift = (step - 5) % 6
          for (const dx of [-1,1]) {
            const x = 37 + dx * (4 + drift)
            art(x, 19 - Math.floor(drift / 2), ['..ww..', '.wwww.', 'wwwwww', 'bbbbbb'])
          }
          if (step >= 13) spark(39, 2 + beat, gold)
        }
        break
      }
      case 'cloud': {
        // The rungs run diagonally into the near edge of the cloud.
        for (const x of [20, 31]) stroke(x, 22, x + 11, 1, gold, 2)
        for (let i = 0; i < 5; i++) box(23 + i * 2, 20 - i * 4, 10, 2, wood)
        art(26, 1, [
          '.........wwwwww.........', '.......wwwwwwwwww.......', '......wwwwwwwwwwww......',
          '...wwwwwwwwwwwwwwwwww...', '..wwwwwwwwwwwwwwwwwwww..', '.wwwwwwwwwwwwwwwwwwwwww.',
          'wwwwwwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwwwwwww', '.bwwwwwwwwwwwwwwwwwwwwb.',
          '..bbbbbbbbbbbbbbbbbbbb..'
        ])
        const up = [0,1,2,3,4,4,3,1][phase]
        const x = 1 + up * 2
        actor(x, -up)
        hand(up >= 2 ? 29 : 25, up >= 2 ? 12 : 16, x + 16, 18 - up)
        box(x + 15, 21 - up - beat, 5, 2, light)
        if (up === 4) spark(44, 13, blue)
        break
      }
      case 'email': {
        actor()
        const fold = Math.min(5, Math.max(0, step - 1) * 2)
        const y = Math.min(15, Math.max(2, step * 2 - 7))
        if (step < 12) {
          for (let i = 0; i < 7; i++) box(33 - i, 6 + i, 3 + 2 * i, 1, violet)
          box(28, y, 13, 11 - fold, white)
          for (let i = 0; i < 3; i++) box(30, y + 1 + i * 2, 7 - i, 1, slate)
          if (fold) box(28, y + 11 - fold, 13, 1 + Math.floor(fold / 2), blue)
        }
        box(25, 13, 19, 10, blue)
        for (let i = 0; i < 9; i++) {
          box(25 + i, 13 + i, 1, 10 - i, light)
          box(43 - i, 13 + i, 1, 10 - i, light)
        }
        if (step >= 11) {
          const depth = Math.min(7, 1 + 3 * (step - 11))
          for (let i = 0; i < depth; i++) box(25 + i, 13 + i, 19 - 2 * i, 1, white)
          if (step >= 13) art(32, 16, ['.r.r.', 'rrrrr', '.rrr.', '..r..'])
        }
        hand(27, Math.min(18, y + 5))
        break
      }
      case 'calendar': {
        actor()
        stroke(41, 6, 46, 21, gold, 2)
        box(24, 21, 24, 2, gold)
        box(24, 5, 19, 16, white)
        box(24, 5, 19, 4, red)
        for (const x of [27,33,39]) box(x, 3, 2, 4, slate)
        art(27, 11, ['..i..', '.ii..', '..i..', '..i..', '..i..', '..i..', '.iii.'])
        const day = Math.floor((tick + 4) / 8) % 2
        art(34, 11, day ?
          ['iiii.', '....i', '....i', '.iii.', '....i', '....i', 'iiii.'] :
          ['.iii.', 'i...i', '....i', '...i.', '..i..', '.i...', 'iiiii'])
        // The loose edge passes over the binding before falling behind.
        const edge = [21,21,18,14,10,6,2,1][phase]
        if (phase >= 2) {
          const y = Math.min(edge, 19)
          box(23, y, 19, Math.min(4, 21 - y), blue)
          box(23, y, 19, 1, light)
        }
        hand(24, phase < 6 ? Math.min(19, edge + 1) : 11 + 3 * (phase - 6))
        break
      }
      case 'archive': {
        const press = [0,0,1,2,4,6,8,8,8,8,8,8,8,6,3,1][step]
        actor(press ? 2 : 0, press === 6 ? -1 : 0)
        box(23, 14, 22, 9, wood)
        for (let i = 0; i < 4; i++) {
          const y = 7 + i * 2 + press
          box(24 + i % 2, y, 18, 2, i % 2 ? light : white)
          box(26 + i % 2, y, 4, 1, violet)
        }
        const lid = 4 + press
        box(30, lid - 3, 8, 4)
        box(32, lid - 2, 4, 2, gold)
        box(22, lid, 24, 3, wood)
        box(22, lid, 24, 1, gold)
        box(23, 15, 22, 8, wood)
        box(23, 22, 22, 1)
        for (const x of [26,40]) {
          box(x, lid, 2, 3, gold)
          box(x, 15, 2, 7, gold)
          box(x - 1, 15, 4, 2, white)
        }
        art(31, 17, ['.bbbbbb', 'bbwwbb.', 'bbwwbb.', 'bbbbb..'])
        hand(24, lid, press ? 19 : 17)
        if (step === 7) {
          spark(43, 9, gold)
          spark(27, 8, gold)
        }
        break
      }
      case 'translate': {
        actor()
        const swap = Math.floor(tick / 6) % 2
        const rise = [0,1,1,1,0,0][tick % 6]
        for (let i = 0; i < 2; i++) {
          const x = 19 + i * 16, y = i === swap ? 3 - rise : 8 + rise
          const french = i === 0
          const color = french ? blue : pink
          box(x, y + 1, 14, 10, color)
          box(x + 1, y, 12, 12, color)
          box(x + 3, y + 12, 3, 1, color)
          box(x + 3, y + 13, 1, 1, color)
          art(x + 4, y + 2, french ?
            ['..ii..', '.i..i.', 'i....i', 'i....i', 'iiiiii', 'i....i', 'i....i', 'i....i'] :
            ['..ii..', '......', 'iiiiii', '.i..i.', '.i..i.', '..ii..', '.i..i.', 'i....i'])
          if (i === swap)
            art(x + 9, y - 2, french ? ['bbwwrr', 'bbwwrr', 'bbwwrr', 'bbwwrr'] :
              ['wwwwww', 'wwrrww', 'wwrrww', 'wwwwww'])
        }
        hand(22, swap ? 21 : 16)
        break
      }
      case 'math': {
        actor()
        box(22, 3, 27, 19, gold)
        box(23, 4, 25, 16, '#214950')
        box(21, 21, 29, 2, wood)
        box(39, 20, 5, 1, white)
        art(25, 6, [
          '.w.......w......www', 'ww...w..ww..www...w', '.w..www..w......www',
          '.w...w...w..www.w..', 'www.....www.....www'
        ])
        const equation = [
          'mmm.....mmm.....m.m', '..m.m.m...m.mmm.m.m', 'mmm..m..mmm.....mmm',
          'm...m.m.m...mmm...m', 'mmm.....mmm.......m'
        ]
        const length = Math.min(19, 2 + step * 2)
        art(25, 13, equation.map(row => row.slice(0, length)))
        const x = step < 11 ? 24 + length : 42 - (step - 10) * 4
        const y = step < 11 ? 14 + bob : 18
        hand(x - 3, y + 2)
        stroke(x - 2, y + 1, x, y, white, 2)
        break
      }
      case 'speech': {
        actor()
        // A suspended ribbon microphone, level meter and recording lamp.
        box(29, 16, 2, 6, slate)
        box(24, 22, 12, 2)
        box(26, 21, 8, 1, violet)
        for (const x of [23,35]) box(x, 10, 2, 6, violet)
        box(24, 15, 12, 2, violet)
        box(26, 17, 8, 1, violet)
        art(26, 3, [
          '..wwww..', '.wwwwww.', 'wwbbbbww', 'bbddddbb', 'wwbbbbww', 'bbddddbb',
          'wwbbbbww', 'bbddddbb', 'wwbbbbww', 'bbddddbb', '.bbbbbb.', '..bbbb..'
        ])
        box(39, 4, 3, 3, phase < 6 ? red : pink)
        art(43, 4, ['wwwwww', 'wwww..', 'wwwwww'])
        for (let i = 0; i < 6; i++) {
          const h = [1,3,5,2,4,1,2,0][(phase + i * 3) % 8]
          box(39 + i * 2, 14 - h, 1, 1 + 2 * h, i % 2 ? mint : blue)
        }
        for (let i = 0; i < 2; i++) box(20 + i * 2, 12 - i - beat, 1, 2 + i * 2 + beat, gold)
        hand(24, 17)
        break
      }
      default: return false
    }
    return true
  }
