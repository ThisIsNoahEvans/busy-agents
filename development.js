  // All poses share the scene clock, which stops at zero for reduced motion.
  function developmentScene(state, {
    box, art, spark, paper, parcel, smoke, tick, phase, beat, bob, ink, mint, white, light,
    gold, red, blue, pink, violet, profile, baseSprite, spriteContext, ms, still,
  }) {
    function actor(x = 0, y = 0, time = ms) {
      spriteContext.save()
      spriteContext.translate(x, y)
      baseSprite('idle', time, profile)
      spriteContext.restore()
    }

    // Keep diagonals on the pixel grid, including both endpoints.
    function line(x, y, endX, endY, color, size = 1) {
      const dx = endX - x, dy = endY - y
      const steps = Math.max(1, Math.abs(dx), Math.abs(dy))
      for (let i = 0; i <= steps; i++)
        box(x + Math.round(dx * i / steps), y + Math.round(dy * i / steps), size, size, color)
    }

    function hand(x, y) {
      box(x - 1, y - 1, 4, 4)
      box(x - 1, y - 1, 3, 3, light)
    }

    function helper(x, y, color, cheering) {
      box(x + 2, y + 8, 2, 2, color)
      box(x + 7, y + 8, 2, 2, color)
      box(x, y, 11, 8)
      box(x + 1, y + 1, 9, 6, color)
      for (const eye of [x + 3, x + 7]) {
        if (cheering) art(eye - 1, y + 3, ['.i.', 'i.i'])
        else box(eye, y + 3, 1, 2)
      }
      if (cheering) {
        for (const arm of [x - 2, x + 11]) box(arm, y + 1, 2, 4, color)
      }
    }

    switch (state) {
      case 'conflict': {
        const pull = [0, 0, 1, 2, 3, 3, 2, 1][phase]
        actor(3 - pull)
        // Pull two crossings flat, leaving the plugs fixed at the far end.
        for (const side of [-1, 1]) {
          const color = side < 0 ? blue : red
          const y = 13 + side * 5
          const grip = 25 - pull
          line(18, 17, grip, y, mint, 2)
          line(grip, y, 29, y, color, 2)
          const bend = y - side * [10, 8, 3, 0][pull]
          line(29, y, 35, bend, color, 2)
          line(35, bend, 42, y, color, 2)
          line(42, y, 46, y, color, 2)
          box(46, y - 2, 3, 6, color)
          for (const pin of [y - 1, y + 2]) box(49, pin, 2, 1, gold)
          hand(grip, y)
        }
        if (pull === 3) spark(36, 13, gold)
        break
      }
      case 'merge': {
        actor()
        // Gold sleepers and two pairs of rails converging at the switch.
        for (const y of [2, 5, 8, 11]) box(30, y, 11, 1, gold)
        for (const side of [-1, 1]) {
          for (const d of [3, 6, 9]) {
            const x = 35 + side * d
            line(x - 5, 11 + d + side * 2, x + 5, 11 + d - side * 2, gold)
          }
        }
        for (const rail of [32, 38]) {
          box(rail, 1, 1, 11, white)
          line(rail, 11, rail - 11, 22, blue, 2)
          line(rail + bob, 11 + bob, rail + 11, 22, mint, 2)
        }
        line(18, 18, 26, 13, mint, 2)
        line(26, 13, 31, 9 - bob * 3, gold, 2)
        box(28, 8 - bob * 3, 7, 3)
        box(29, 8 - bob * 3, 5, 2, violet)
        hand(26, 13)
        if (!bob) spark(36, 10)
        break
      }
      case 'merged':
        baseSprite('done', ms, profile)
        helper(24, 13 - bob * 2, pink, true)
        helper(39, 13 - [3, 1, 0, 0, 0, 2, 4, 4][phase], blue, true)
        for (let i = 0; i < 13; i++) {
          const x = (i * 19 + (i % 2 ? beat : 1 - beat)) % 50
          box(x, (i * 7 + tick * 2) % 11, 1 + beat, 2 - beat, [mint, gold, pink, violet][i % 4])
        }
        break
      case 'review': {
        // Pose the face and glasses together so even quick models stay aligned.
        actor(0, -beat, 0)
        art(4, 13 - beat, ['ggggggg.ggggggg','gwbdddg.gwbdddg','gbddwwgggbddwwg','gdddwwg.gdddwwg','.ggggg...ggggg.'])
        box(26, 7, 15, 17)
        box(27, 7, 13, 16, white)
        for (const y of [10, 13, 16, 19]) box(29, y, y === 13 ? 7 : 9, 1)
        const x = 29 + phase, y = phase < 4 ? 14 : 17
        box(29, 14, Math.min(phase + 1, 4), 1, red)
        if (phase >= 4) box(32, 17, phase - 2, 1, red)
        line(18, 19, x + 3, y - 4, mint, 2)
        line(x + 1, y - 2, x + 9, y - 10, red, 3)
        box(x, y - 1, 2, 2)
        box(x + 8, y - 9, 2, 2, white)
        hand(x + 4, y - 4)
        break
      }
      case 'ci':
      case 'ciFail': {
        const jam = state === 'ciFail'
        actor(jam ? beat : 0)
        const belt = jam ? 0 : phase
        for (const leg of [24, 46]) box(leg, 20, 2, 4, violet)
        box(21, 16, 30, 6)
        box(22, 16, 28, 1, jam ? red : mint)
        for (let i = 0; i < 7; i++) {
          const x = 23 + i * 4
          box(x, 18, 3, 3, violet)
          box(x + belt % 3, 19, 1, 1)
        }
        if (jam) {
          parcel(27 + beat, 8)
          parcel(38, 8)
          smoke(37, 8)
          smoke(40, 8)
          art(30, 9, ['i...i','.i.i.','..i..','.i.i.','i...i'])
          spark(38, 15 - beat, red)
          art(20, 3 + bob, ['.b.','.b.','bbb','bw.'])
        } else {
          parcel(23 + belt * 2, 8)
          art(42, 2, ['...m.','...mm','mmmmm','...mm','...m.'])
        }
        break
      }
      case 'debug': {
        const run = [0, 1, 3, 5, 6, 5, 3, 1][phase]
        const swing = [0, 0, 2, 5, 7, 5, 2, 0][phase]
        actor(run, -beat)
        for (const x of [1, 5]) box(x + run, 18 + x % 3 + beat, 3, 1, light)
        line(17 + run, 19, 29 + run, 10 + swing, gold, 2)
        hand(21 + run, 16 + Math.floor(swing / 2))
        art(27 + run, 2 + swing, [
          '...wwwww....','..wb.b.bww..','.w.b.b.b.bw.','w.b.b.b.b.bw','wb.b.b.b.bbw',
          'w.b.b.b.b.w.','.w.b.b.b.w..','.wwbbbbww...','...wwww.....',
        ])
        const bug = 37 + run
        const y = 13 - bob * 2
        art(bug, y, ['.....g..g','......gg.','..rrrrii.','.rrirriww','rirrrriww','rrrirriii','.rrrrrr..'])
        for (const dx of [0, 3, 5]) box(bug + dx + beat, y + 7, 1, 2, gold)
        break
      }
      case 'approval': {
        actor()
        const x = 24 + bob * 2
        line(18, 18, x, 16, mint, 3)
        box(x, 5, 15, 19)
        box(x + 1, 6, 13, 17, gold)
        box(x + 2, 7, 11, 15, white)
        art(x + 4, 4, ['..iii..','.iwwwi.','idddddi','ivvvvvi','iiiiiii'])
        for (const y of [11, 14]) box(x + 3, y, y === 11 ? 9 : 6, 1)
        art(x + 3, 17, ['iiii','iwwi','iwwi','iiii'])
        box(x + 8, 20, 4, 1, violet)
        hand(x, 17)
        art(45, 6 - beat, ['ggg','ggg','ggg','ggg','.g.','...','ppp','ppp'])
        break
      }
      case 'waiting': {
        const lift = [3, 3, 3, 2, 0, 0, 1, 3][phase]
        actor(0, -beat)
        box(14 + beat, 22 - beat, 6, 2, mint)
        line(17, 19, 26, 17 - lift, violet, 4)
        box(24, 15 - lift, 13, 5, light)
        box(27, 11 - lift, 5, 13, gold)
        art(24, 12 - lift, [
          '...iiiii...','.iigggggii.','.igwwwwwgi.','igwwwwwwwgi','igwwwwwwwgi',
          'igwwwwwwwgi','igwwwwwwwgi','igwwwwwwwgi','.igwwwwwgi.','.iigggggii.','...iiiii...',
        ])
        const dx = [0, 2, 3, 2, 0, -2, -3, -2][phase]
        const dy = [-3, -2, 0, 2, 3, 2, 0, -2][phase]
        line(29, 17 - lift, 29 + dx, 17 - lift + dy, ink)
        box(28, 17 - lift, 2, 1, red)
        if (lift === 3) {
          for (let i = 0; i < 3; i++) box(37 + 4 * i, 6, 2, 2, gold)
        }
        break
      }
      case 'limit': {
        actor(12, -5, 0)
        // Shoes stick out underneath the board as the warning lamps alternate.
        for (const x of [15, 25]) box(x, 21, 6, 3, light)
        for (const x of [5, 41]) {
          box(x, 12, 3, 11, gold)
          box(x - 2, 22, 7, 2, violet)
          const lit = (x === 5) === (phase < 4)
          box(x - 1, 8, 5, 5)
          box(x, 9, 3, 3, lit ? gold : red)
          if (lit) spark(x + 1, 6)
        }
        box(2, 13, 45, 8)
        box(3, 14, 43, 6, white)
        for (let i = 0; i < 5; i++) line(3 + i * 9, 16, 5 + i * 9, 14, red, 4)
        for (const x of [16, 31]) hand(x, 13)
        break
      }
      case 'compact': {
        actor()
        paper(29, 1 + phase)
        line(17, 18, 28, 5 + phase, mint, 2)
        hand(28, 5 + phase)
        for (let i = 0; i < 6; i++) {
          const length = 3 + (i * 3 + tick) % 5
          box(27 + 2 * i, 17, 1, length, i % 2 ? white : blue)
        }
        for (const x of [23, 41]) box(x, 15, 2, 9, violet)
        box(22, 10, 22, 8)
        box(23, 11, 20, 5, violet)
        box(27, 11, 12, 1)
        box(39, 13, 2, 2, beat ? mint : light)
        for (let i = 0; i < 6; i++) box(27 + 2 * i + beat, 15, 1, 2)
        break
      }
      case 'retry': {
        actor(7, -1, 0)
        // Pull each cuff back towards the shoulder, one after the other.
        for (const side of [-1, 1]) {
          const shoulder = 18 + side * 7
          const roll = Math.max(0, Math.min(3, phase - (side < 0 ? 0 : 3)))
          const cuff = shoulder + side * (6 - roll * 2)
          const fist = shoulder + side * 8
          box(Math.min(fist, shoulder), 18, 10, 4, light)
          box(Math.min(cuff, shoulder), 17, Math.abs(shoulder - cuff) + 2, 6, blue)
          box(cuff, 16, 3, 8, violet)
          box(cuff, 16, 1, 8, white)
          box(fist, 16, 2, 4, light)
          hand(fist, 16 - Math.min(roll, 1))
          if (roll === 3) spark(fist, 11, gold)
        }
        art(37, 7 - bob, [
          '...mmmmmm...', '..mmmmmmmm..', '.mmm....mmm.', '.mm......mm.',
          'mm.......mm.', 'mm.....mmmmmm', 'mm......mmmm', '.mm......mm.',
          '.mmm........', '..mmmmmmmm..', '...mmmmmm...',
        ])
        break
      }
      case 'briefing': {
        actor()
        helper(26, 14 - (phase < 4 ? beat : 0), pink, false)
        helper(40, 14 - (phase >= 4 ? beat : 0), blue, false)
        paper(16, 13)
        const to = phase < 4 ? 28 : 41
        const step = still ? 2 : phase % 4
        const x = 21 + Math.round((to - 21) * step / 3)
        const y = [8, 3, 1, 4][step]
        line(18, 18, 24, 12 + step, mint, 2)
        hand(24, 12 + step)
        paper(x, y)
        box(x + 1, y + 1, 4, 1, phase < 4 ? pink : blue)
        if (step === 3) hand(to, 14)
        break
      }
      case 'bandGuitar':
      case 'bandDrums':
      case 'bandKeys': {
        // Keep the earcups locked to the head while the instrument keeps time.
        const lift = [0, 2, 1, 0][phase % 4]
        actor(0, -lift, 0)
        art(3, 4 - lift, [
          '....vvvvvvvvv....','..vvwwwwwwwwwvv..','.vv...........vv.','.v.............v.',
          'vv.............vv','v...............v','v...............v','v...............v',
        ])
        for (const x of [1, 17]) art(x, 11 - lift, ['.iii.','ivvvi','ivpvi','ivpvi','ivpvi','ivvvi','.iii.'])
        art(24 + bob, 2 - lift, ['..ggg','..g.g','..g..','ggg..','ggg..'])
        if (state === 'bandGuitar') {
          art(14, 13 - lift, [
            '........pppp.','..pppp.pppppp','.prrrrprrwwrp','prrrwwwwwrrrp','prrwwiiiwwpp.',
            'prrwwiiiwwp..','prrwwwwwwrp..','prrrwwrrrp...','.prrrrrrp....','..pppppp.....',
          ])
          line(23, 17 - lift, 42, 7, gold, 3)
          line(20, 18 - lift, 44, 7, ink)
          art(42, 3, ['..g.g..','.gggggg','ggiiiig','ggggggg','.g.g...'])
          hand(19 + beat * 2, 16 - lift + 4 * beat)
          hand(33 + bob, 12 - lift)
        } else if (state === 'bandDrums') {
          box(44, 10, 2, 14, violet)
          box(42, 22, 6, 2, violet)
          art(38, 8 + beat, ['.....ggg.....','..ggggggggg..','ggggwwwwwgggg'])
          for (const x of [18, 31]) {
            const hit = (x === 18) === !!beat
            const y = x === 18 ? 17 : 15
            box(x, y, 12, 7)
            box(x + 1, y + 1, 10, 5, x === 18 ? red : blue)
            box(x, y, 12, 2, white)
            for (const lug of [x + 2, x + 9]) box(lug, y + 2, 1, 4, light)
            line(x - 7, 18, x + 5, hit ? y - 1 : y - 8, gold, 2)
            hand(x - 6, 18)
            if (hit) spark(x + 7, y - 3)
          }
        } else {
          line(23, 17, 42, 23, violet)
          line(42, 17, 23, 23, violet)
          box(17, 10, 33, 9)
          box(17, 10, 33, 2, pink)
          for (let i = 0; i < 8; i++) {
            const x = 18 + i * 4
            box(x, 12, 3, 6, i === phase ? mint : white)
            if (i !== 2 && i !== 6 && i !== 7) box(x + 2, 12, 3, 4)
          }
          hand(20 + 3 * bob, 13 - beat * 2)
          hand(34 + 4 * beat, 11 + beat * 2)
        }
        break
      }
      default: return false
    }
    return true
  }
