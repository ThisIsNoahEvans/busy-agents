  // Shared scratch canvas. Each draw copies a complete sprite before the next
  // character uses it, so the office and composer need no per-thread textures.
  const spriteSheet = document.createElement('canvas')
  spriteSheet.width = 52
  spriteSheet.height = 24
  const spriteContext = spriteSheet.getContext('2d')
  const baseSprite = renderer(spriteContext)
  const nativeStates = new Set(['idle', 'thinking', 'read', 'web', 'edit', 'command', 'reply', 'agent', 'done', 'question', 'approval'])
  const idleSequence = ['look', 'stretch', 'coffee', 'habit', 'book', 'walk', 'game', 'habit', 'look']
  const season = Math.floor((new Date().getMonth() + 1) % 12 / 3)

  // Local wall time and reported run age stay independent of animation speed.
  function nightShift(hour) {
    return hour >= 22 ? 1 : hour < 6 ? 2 + Math.floor(hour / 3) : 0
  }

  function scene(ctx, state, time, profile, detail = {}, settings = {}) {
    const { provider, model } = profile
    const still = motion.matches || settings.reduced
    const ms = still ? 0 : time
    const tick = Math.floor(ms / 150)
    const beat = tick % 2
    const phase = tick % 8
    const bob = [0, 1, 2, 2, 1, 0, 0, 0][phase]
    const blue = '#66cbff', violet = '#af95ff', white = '#fff6e4', red = '#ff596e'
    const palette = { i:ink, m:mint, w:white, p:pink, g:gold, b:blue, v:violet, r:red, d:'#494469' }
    const box = (x, y, w, h, color = ink) => {
      spriteContext.fillStyle = color
      spriteContext.fillRect(x, y, w, h)
    }
    const art = (x, y, rows) => {
      rows.forEach((row, dy) => {
        for (let j = 0; j < row.length; j++)
          if (row[j] !== '.') box(x + j, y + dy, 1, 1, palette[row[j]])
      })
    }
    function spark(x, y, color = gold) {
      box(x - 1, y, 3, 1, color)
      box(x, y - 1, 1, 3, color)
    }
    function smoke(x, y) {
      for (let i = 0; i < 3; i++) {
        const age = (tick + i * 3) % 9
        box(x + [0, 1, 1, 0, -1, -1, 0, 1, 1][age], y - age, age > 5 ? 3 : 2, 2, age > 5 ? violet : white)
      }
    }
    function cup(x, y) {
      art(x, y, ['wwwwwww..','wgggggw..','wwwwwwwww','wwwwwwi.w','wwwwwwwww','.wwwww...','iiiiiiii.'])
      smoke(x + 3, y - 2)
    }
    function paper(x, y) {
      art(x, y, ['wwwwww..','wwwwwwb.','wwwwwwwb','wddddddw','wwwwwwww','wddddwww','wwwwwwww','wdddddww','wwwwwwww','wwwwwwww'])
    }
    function parcel(x, y) {
      art(x, y, ['ggggwwwgggg','ggggwwwgggg','iiiiiiiiiii','gggggwggggg','gggggwggggg','ggggggggggg','gggiiiggggg','iiiiiiiiiii'])
    }
    function sweat() {
      art(20, 3 + phase, ['.b.','.b.','bbb','bw.'])
    }

    const idleMs = still ? 0 : Math.max(0, detail.idleMs || 0)
    const mode = state === 'idle' && (detail.typing ? 'wake' : detail.idleAction ||
      (idleMs >= 45000 ? 'sleep' : idleSequence[Math.floor(idleMs / 5000)]))
    const walking = mode === 'walk' || state === 'waiting' || (detail.waiting && state === 'thinking')
    const jumping = state === 'pass' || state === 'done'
    const deskWork = ['thinking','edit','read','reply','command'].includes(state)
    const sleepy = deskWork ? detail.night ?? nightShift(new Date().getHours()) : 0
    spriteContext.clearRect(0, 0, spriteSheet.width, spriteSheet.height)
    if (state === 'audio') {
      // Move the headset with the dancer, leaving the speakers on the floor.
      spriteContext.save()
      spriteContext.translate([1,2,3,2,1,0,0,0][phase], -[0,1,3,1][phase % 4])
      baseSprite('idle', 0, profile)
      art(3, 4, ['....vvvvvvvvv....','..vvwwwwwwwwwvv..','.vv...........vv.','.v.............v.','vv.............vv','v...............v','v...............v','v...............v'])
      for (const x of [1,17]) art(x, 11, ['.iii.','ivvvi','ivpvi','ivpvi','ivpvi','ivvvi','.iii.'])
      spriteContext.restore()
    } else baseSprite(jumping ? 'done' : nativeStates.has(state) && !walking ? state : 'idle', ms, profile, !!detail.children?.length, sleepy)
    // Follow the mouse only while resting. Relocate both pupils together,
    // preserving the original movement of each model's eyes and glasses.
    if (mode === 'look' || mode === 'sleep' || state === 'fail') {
      const swift = /^(flash|haiku|mini|nano|spark|fast)$/.test(model)
      const frame = Math.floor(ms / (({minimal:100, low:130, medium:180, high:225, max:270}[profile.effort] || 180) *
        (swift ? 0.8 : /^(opus|pro)$/.test(model) ? 1.2 : 1)))
      const pulse = frame % (swift ? 4 : model === 'opus' ? 12 : 8)
      const y = 15 - (pulse === 1 && (swift || model === 'sonnet' || profile.effort === 'low') ? 2 :
        provider === 'gemini' && pulse < 3 ? 1 : 0)
      const glasses = model === 'opus' || model === 'pro'
      const crab = provider === 'claude' && !glasses
      const fill = crab ? '#ff9166' : glasses ? '#454266' : ink
      const pupil = crab ? ink : light
      const gaze = still ? 0 : Math.sign(detail.mouseX ?? Math.sin(ms / 730))
      for (const x of [9, 14]) {
        box(x, y, 2, 2, fill)
        if (mode === 'sleep') box(x - 1, y + 1, 3, 1, pupil)
        else if (state === 'fail') art(x - 1, y - 1, ['r.r','.r.','r.r'])
        else box(x + gaze, y, 2, frame % (swift ? 13 : 23) === 12 ? 1 : 2, pupil)
      }
    }

    if (settings.seasonal && !sleepy && state !== 'audio') {
      if (season === 0) art(6, 2, ['......www','...rrrr.w','..rrrrr..','.rrrrrrr.','wwwwwwwww'])
      if (season === 1) art(4, 4, ['.pp.','pggp','pggp','.pp.','..m.'])
      if (season === 2) art(5, 3, ['..ggggg..','.ggggggg.','.rrrrrrr.','ggggggggg'])
      if (season === 3) art(4, 2, ['..g..','g.g.g','ggggg','.rrr.','..g..'])
    }
    switch (mode) {
      case 'stretch':
        for (const x of [1, 20]) {
          box(x, 8 - bob, 2, 7 + bob, mint)
          box(x - 1, 6 - bob, 4, 3, light)
        }
        break
      case 'coffee': cup(20, 17 - bob * 2); break
      case 'book':
        art(16, 14 - beat, ['wwwwww...wwwwww','wwwwwwwwwbwwwww','wddddwwiwwdddrw','wwwwwwwiwwwwwww','wddwwwwiwddwwww','wwwwwwwiwwwwwww','bbbbbbbibbbbbbb'])
        box(23 - bob, 14 - beat, 1, 6, blue)
        break
      case 'game':
        art(15, 15, ['.vvvvvvvvvvv.','vvvivvvvvvvvv','vviiivvvvgvpv','vvvivvvvvvvvv','vvvvvvvvvvvvv','vvv.......vvv'])
        spark(25, 9 + beat, mint)
        if (beat) spark(30, 6, pink)
        break
      case 'sleep':
        for (let i = 0; i < 2; i++) art(22 + i * 6, 10 - i * 5 - bob, ['bbbb','..b.','.b..','bbbb'])
        break
      case 'wake':
        for (let i = 0; i < 3; i++) box(20 + i * 3, 2 + Math.abs(i - 1) * 3 - beat, 2, 4, gold)
        break
      case 'habit':
        if (provider === 'claude') {
          paper(24, 13)
          paper(26, 12)
          for (let i = 0; i < 6; i++) box(27 + phase % 4 + i, 16 - i, 2, 2, gold)
        } else if (provider === 'gemini') {
          spark(24 + phase, 6 + bob, pink)
          spark(32 - phase, 13 - bob, gold)
          spark(39, 4 + phase, blue)
        } else if (provider === 'grok') {
          art(4, 13 - beat, ['iiiiiiiiiiiiiii','iiviii.iiiviii.','.iivii..iiivii.','..iii....iii...'])
        } else if (provider === 'local') {
          art(23, 13, beat ? ['vvv.vvv','..v.v..','..www..','..v.v..','vvv.vvv'] :
            ['v..v..v','v..v..v','vvwwwvv','v..v..v','v..v..v'])
          smoke(7, 8)
        } else {
          art(16 + beat, 11 - bob, ['.......ww','......ww.','.....ww..','....ww...','ww.ww....','wwww.....','.wwwww...','....ww...'])
          spark(18, 18, gold)
        }
        break
    }

    switch (state) {
      case 'test':
        box(24, 12, 24, 10)
        box(26, 14, 20, 6, '#494469')
        for (let i = 0; i <= tick % 5; i++) box(26 + 4 * i, 14, 3, 6, mint)
        break
      case 'pass':
        art(33, 9 - bob, ['........mm','.......mmm','......mmm.','mm...mmm..','mmm.mmm...','.mmmmm....','..mmm.....','...m......'])
        break
      case 'fail':
        art(28 + beat, 9, ['rr.....rr','rrr...rrr','.rrr.rrr.','..rrrrr..','...rrr...','..rrrrr..','.rrr.rrr.','rrr...rrr','rr.....rr'])
        sweat()
        break
      case 'commit':
        paper(30, 2 + phase * 2)
        parcel(28, 16)
        break
      case 'push':
        art(28, 10 - phase, ['...w...','..www..','.wwwww.','.wbbbw.','.wbbbw.','.wwwww.','rrwwwrr','r.iii.r','..ggg..','...r...'])
        box(31, 20 - phase, 1, 2 + beat, gold)
        break
      case 'pr':
        box(27, 4, 2, 20, light)
        box(29, 5, 7, 9, mint)
        box(36, 5 + beat, 6, 9, mint)
        art(31, 6, ['i..ii','i...i','iiiii','i....','ii...'])
        break
      case 'review':
        paper(25, 13)
        paper(30, 12)
        art(27 + phase, 10, ['.bbbbb..','bb...bb.','b.....b.','b.....b.','bb...bb.','.bbbbb..','.....bb.','......bb'])
        break
      case 'install':
        parcel(25, 16)
        art(25, 13, ['gg.......gg','.gg.....gg.','..gg...gg..'])
        box(28, 11 - phase, 5, 5, mint)
        box(29, 12 - phase, 3, 3, ink)
        break
      case 'debug':
        art(29 + phase * 2, 15 - bob, ['.r...r.','..rrr..','rrrrrrr','.ririr.','rrrrrrr','.rrrrr.'])
        box(20 + phase, 17, 7, 2, gold)
        break
      case 'delete':
        art(36, 15, ['bbbbbbbbb','.bdbdbdb.','.bdbdbdb.','.bdbdbdb.','.bdbdbdb.','.bdbdbdb.','.bbbbbbb.'])
        box(24 + 2 * phase, [15,11,8,6,6,8,11,15][phase], 4, 3, white)
        break
      case 'audio':
        for (const x of [28, 40]) {
          art(x, 10, ['.iiiiiiii.','iddddddddi','idddwwdddi','idddwwdddi','iddddddddi','iddvvvvddi','idviiiivdi','iviimmiivi','iviimmiivi','idviiiivdi','iddvvvvddi','iddddddddi','.iiiiiiii.'])
          if (phase % 4 === 2) box(x + 3, 16, 4, 4, mint)
        }
        art(25, 3 - bob, ['..ggg','..g.g','..g..','ggg..','ggg..'])
        art(36, 1 + bob, ['..ppppp','..p...p','..p...p','..p.ppp','ppp.ppp','ppp....'])
        break
      case 'image':
        for (let i = 0; i < 5; i++) {
          box(33 - i, 14 + 2 * i, 2, 2, gold)
          box(34 + i, 14 + 2 * i, 2, 2, gold)
        }
        box(26, 6, 16, 12, white)
        box(27, 7, 14, 7, blue)
        box(37, 8, 3, 3, gold)
        box(27, 14, 14, 3, mint)
        box(29, 9 + phase, 2, 6, pink)
        break
      case 'compact':
        for (let i = 0; i < 3; i++) paper(25 + 4 * i, 1 + phase * 2)
        box(25, 12, 16, 2, gold)
        box(25, 14, 16, 9, '#a45539')
        for (const x of [28, 36]) box(x, 13, 2, 10, gold)
        box(31, 16, 3, 2, white)
        break
      case 'limit':
        for (let i = 0; i < 5; i++) {
          box(27 + i, 7 + i, 10 - i*2, 1, i >= phase ? gold : ink)
          box(27 + i, 16 - i, 10 - i*2, 1, i < phase ? gold : ink)
        }
        for (const y of [5,17]) box(26, y, 12, 2, light)
        break
      case 'offline':
        box(18, 19, 10, 2, violet)
        box(25, 16, 5, 7, violet)
        for (const y of [17,21]) box(30, y, 3, 1, light)
        box(37 + beat, 16, 5, 7, blue)
        box(42 + beat, 19, 7, 2, blue)
        art(32, 5 - beat, ['..gg.','.gg..','ggggg','..gg.','.gg..'])
        break
      case 'error':
        smoke(17, 9)
        art(27, 10 + beat, ['...ggg...','..ggigg..','.gggiggg.','.gggiggg.','ggggggggg','ggggigggg','ggggggggg'])
        break
    }

    if (sleepy) {
      art(42, 3, ['..gggg..','.gggggg.','gggggggg','wwwgwwww','...d....','...d....','...d....','..ddd...'])
      if (sleepy >= 2 && tick % 18 < 6) art(22, 5 - bob, ['bbb','..b','.b.','b..','bbb'])
    }
    // Leave the active tool visible as the desk fills up.

    const load = detail.context
    const busy = !mode && !jumping && !['question','approval','compact','error','limit','offline','fail','ciFail','merged','deployed'].includes(state)
    if (busy && detail.startedAt) {
      const cups = Math.min(3, Math.floor((Date.now() - detail.startedAt) / 300000))
      for (let i = 0; i < cups; i++)
        art(45 - 7 * i, 19, ['wwww..','wggwww','wwww.w','wwwww.','iiii..'])
    }
    if (busy && load != null) {
      if (load >= 80) {
        const layers = 1 + Math.floor((Math.min(load, 100) - 80) / 4)
        for (let i = 0; i < layers; i++) {
          const x = i % 2
          art(x, 21 - i * 3, ['wwwwwwwwww','bbbbbbbbbw','dddddddddd'])
          if (i >= 2) art(11 - x, 27 - i * 3, ['wwwwwwwww','wwwwwwwww','ddddddddd'])
        }
      } else if (load >= 75) sweat()
      else if (load < 25 && phase < 3) spark(3, 3 + beat, mint)
    }
    if (busy && !walking && state !== 'agent' && tick % 36 >= 30) {
      if (provider === 'local') {
        box(5, 16, 13, 1, violet)
        if (state === 'command') smoke(7, 9)
      }
      if (provider === 'claude' && state === 'thinking') cup(42, 17 - bob)
      if (provider === 'gemini') spark(24 + bob, 3, blue)
      if (provider === 'codex' && (state === 'edit' || state === 'command'))
        box(21 + beat, 19 - beat, 4, 2, mint)
      if (provider === 'grok' && state === 'thinking')
        art(4, 13 - beat, ['iiiiiiiiiiiiiii','iiviii.iiiviii.','.iivii..iiivii.'])
    }
    if (walking) {
      for (const x of [6, 14]) box(x, 21 + (x === 6 ? beat : 1 - beat), 4, 2, light)
    }
    ctx.save()
    ctx.imageSmoothingEnabled = false
    if (settings.skin === 'neon') ctx.filter = 'saturate(2) hue-rotate(32deg)'
    if (settings.skin === 'pastel') ctx.filter = 'saturate(.66) brightness(1.25)'
    if (walking) {
      const step = tick % 24
      if (step < 12) ctx.translate(step * 2, 0)
      else {
        ctx.translate(23 + (23 - step) * 2, 0)
        ctx.scale(-1, 1)
      }
    } else if (mode === 'wake') ctx.translate(0, -bob)
    else if (state === 'debug') ctx.translate(Math.floor(phase / 3), 0)
    else if (state === 'fail' && !still) ctx.translate(beat, 0)
    ctx.drawImage(spriteSheet, 0, 0)
    ctx.restore()
  }
