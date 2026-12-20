window.PrinceEngine = (function () {
  const COYOTE_MAX = 0.12;
  const BUFFER_MAX = 0.12;
  const GRAVITY = 1550;
  const WALK_SPEED = 115;
  const RUN_SPEED = 245;
  const JUMP_VEL = -545;

  function createSession(stageData) {
    const map = stageData.map.map(row => row.slice());
    const ts = stageData.tileSize || 48;
    return {
      stage: stageData,
      map,
      ts,
      worldW: map[0].length * ts,
      worldH: map.length * ts,
      camX: 0,
      time: 0,
      status: 'playing', // playing | dead | clear
      gateOpen: false,
      crumbleTimers: {},
      enemies: (stageData.enemies || []).map(e => ({
        id: e.id,
        x: e.x * ts,
        y: e.y * ts,
        w: 28,
        h: 46,
        vx: -58,
        facing: -1,
        hp: e.hp || 2,
        maxHp: e.hp || 2,
        patrolMin: e.patrolMin * ts,
        patrolMax: e.patrolMax * ts,
        attackCooldown: 0,
        windupTimer: 0,
        slashTimer: 0,
        hurtTimer: 0
      })),
      player: {
        x: stageData.spawn.x * ts,
        y: stageData.spawn.y * ts,
        w: 26,
        h: 44,
        vx: 0,
        vy: 0,
        facing: 1,
        hp: stageData.playerHp || 3,
        maxHp: stageData.playerHp || 3,
        onGround: false,
        coyoteTimer: 0,
        jumpBuffer: 0,
        actionTimer: 0,
        invulnTimer: 0,
        rolling: false,
        slashing: false,
        animTime: 0
      }
    };
  }

  function isSolid(sess, c, r) {
    if (r < 0 || r >= sess.map.length || c < 0 || c >= sess.map[0].length) return true;
    const t = sess.map[r][c];
    if (t === 1 || t === 3) return true;
    if (t === 5 && !sess.gateOpen) return true;
    return false;
  }

  function hasNearbyEnemy(sess) {
    const p = sess.player;
    return sess.enemies.some(e => e.hp > 0 && Math.hypot((e.x + e.w/2) - (p.x + p.w/2), (e.y + e.h/2) - (p.y + p.h/2)) < 120);
  }

  function damagePlayer(sess, dmg) {
    const p = sess.player;
    if (p.invulnTimer > 0) return;
    p.hp -= dmg;
    p.invulnTimer = 0.85;
    if (window.PrinceAudio) window.PrinceAudio.hit();
    if (p.hp <= 0) {
      p.hp = 0;
      sess.status = 'dead';
    }
  }

  function step(sess, input, dt) {
    if (sess.status !== 'playing') return;
    dt = Math.min(dt, 0.05);
    sess.time += dt;
    const p = sess.player;
    const ts = sess.ts;

    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.actionTimer > 0) {
      p.actionTimer -= dt;
      if (p.actionTimer <= 0) {
        p.rolling = false;
        p.slashing = false;
      }
    }

    // Update crumble tiles
    Object.keys(sess.crumbleTimers).forEach(k => {
      sess.crumbleTimers[k] -= dt;
      if (sess.crumbleTimers[k] <= 0) {
        const [r, c] = k.split(',').map(Number);
        sess.map[r][c] = 0;
        delete sess.crumbleTimers[k];
      }
    });

    // Horizontal movement (A안: walk vs run + immediate brake)
    if (p.rolling) {
      p.vx = p.facing * (RUN_SPEED * 1.15);
      p.animTime += dt * 10;
    } else if (input.moveDir !== 0) {
      p.facing = input.moveDir > 0 ? 1 : -1;
      p.vx = input.moveDir * (input.running ? RUN_SPEED : WALK_SPEED);
      p.animTime += dt * (input.running ? 11 : 6);
    } else {
      p.vx = 0;
    }

    // Jump buffering
    if (input.jumpPressed) {
      p.jumpBuffer = BUFFER_MAX;
    } else if (p.jumpBuffer > 0) {
      p.jumpBuffer -= dt;
    }

    // Separate Roll & Slash actions
    if (input.slashPressed && p.actionTimer <= 0) {
      p.slashing = true;
      p.actionTimer = 0.24;
      if (window.PrinceAudio) window.PrinceAudio.slash();
      sess.enemies.forEach(e => {
        if (e.hp <= 0) return;
        const dx = (e.x + e.w/2) - (p.x + p.w/2);
        const dy = Math.abs((e.y + e.h/2) - (p.y + p.h/2));
        if (dy < 40 && Math.sign(dx) === p.facing && Math.abs(dx) < 72) {
          e.hp -= 1;
          e.hurtTimer = 0.22;
          e.windupTimer = 0;
          if (window.PrinceAudio) window.PrinceAudio.hit();
        }
      });
    } else if (input.rollPressed && p.actionTimer <= 0) {
      p.rolling = true;
      p.invulnTimer = 0.32;
      p.actionTimer = 0.30;
    }

    // Move X
    p.x += p.vx * dt;
    let leftCol = Math.floor(p.x / ts);
    let rightCol = Math.floor((p.x + p.w) / ts);
    let topRow = Math.floor(p.y / ts);
    let botRow = Math.floor((p.y + p.h - 2) / ts);

    if (p.vx > 0 && (isSolid(sess, rightCol, topRow) || isSolid(sess, rightCol, botRow))) {
      if (!p.onGround && isSolid(sess, rightCol, botRow) && !isSolid(sess, rightCol, botRow - 1)) {
        p.y = botRow * ts - p.h;
        p.vy = 0;
        p.onGround = true;
      } else {
        p.x = rightCol * ts - p.w - 0.1;
      }
    } else if (p.vx < 0 && (isSolid(sess, leftCol, topRow) || isSolid(sess, leftCol, botRow))) {
      if (!p.onGround && isSolid(sess, leftCol, botRow) && !isSolid(sess, leftCol, botRow - 1)) {
        p.y = botRow * ts - p.h;
        p.vy = 0;
        p.onGround = true;
      } else {
        p.x = (leftCol + 1) * ts + 0.1;
      }
    }

    // Coyote time & Jump execution
    if (p.onGround) {
      p.coyoteTimer = COYOTE_MAX;
    } else if (p.coyoteTimer > 0) {
      p.coyoteTimer -= dt;
    }

    if (p.jumpBuffer > 0 && p.coyoteTimer > 0) {
      p.vy = JUMP_VEL;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBuffer = 0;
      if (window.PrinceAudio) window.PrinceAudio.jump();
    }

    // Gravity & Move Y
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;
    p.onGround = false;

    leftCol = Math.floor((p.x + 3) / ts);
    rightCol = Math.floor((p.x + p.w - 3) / ts);
    topRow = Math.floor(p.y / ts);
    botRow = Math.floor((p.y + p.h) / ts);

    if (p.vy >= 0 && (isSolid(sess, leftCol, botRow) || isSolid(sess, rightCol, botRow))) {
      p.y = botRow * ts - p.h;
      p.vy = 0;
      p.onGround = true;
      [leftCol, rightCol].forEach(cc => {
        if (sess.map[botRow] && sess.map[botRow][cc] === 3) {
          const k = `${botRow},${cc}`;
          if (!(k in sess.crumbleTimers)) sess.crumbleTimers[k] = 0.55;
        }
      });
    } else if (p.vy < 0 && (isSolid(sess, leftCol, topRow) || isSolid(sess, rightCol, topRow))) {
      p.y = (topRow + 1) * ts;
      p.vy = 0;
    }

    // Tile checks
    const cx = Math.floor((p.x + p.w / 2) / ts);
    const cy = Math.floor((p.y + p.h / 2) / ts);
    const footY = Math.floor((p.y + p.h - 2) / ts);
    const tileCenter = (sess.map[cy] && sess.map[cy][cx]) || 0;
    const tileFoot = (sess.map[footY] && sess.map[footY][cx]) || 0;

    if ((tileCenter === 4 || tileFoot === 4) && !sess.gateOpen) {
      sess.gateOpen = true;
      if (window.PrinceAudio) window.PrinceAudio.switchOn();
    }

    // Fixed spikes (2)
    if ((tileCenter === 2 || tileFoot === 2) && p.invulnTimer <= 0) {
      damagePlayer(sess, 1);
    }

    // Periodic pop-up spikes (8)
    if (tileCenter === 8 || tileFoot === 8) {
      const col = cx;
      const cycle = (sess.time * 1.15 + col * 0.4) % 2.4;
      const active = cycle > 1.15 && cycle < 1.95;
      if (active && p.invulnTimer <= 0) {
        damagePlayer(sess, 1);
      }
    }

    // Guillotine blade (7)
    if (tileCenter === 7 || tileFoot === 7) {
      const col = cx;
      const cycle = (sess.time * 1.35 + col * 0.55) % 2.2;
      const down = cycle > 0.9 && cycle < 1.35;
      if (down && p.invulnTimer <= 0 && !p.rolling) {
        damagePlayer(sess, 1);
      }
    }

    // Pitfall
    if (p.y > sess.worldH + 40) {
      p.hp = 0;
      sess.status = 'dead';
      if (window.PrinceAudio) window.PrinceAudio.hit();
    }

    // Exit door
    if (tileCenter === 6 && sess.gateOpen) {
      sess.status = 'clear';
      if (window.PrinceAudio) window.PrinceAudio.clear();
    }

    // Enemies AI (patrol + chase + wind-up slash)
    sess.enemies.forEach(e => {
      if (e.hp <= 0) return;
      if (e.hurtTimer > 0) e.hurtTimer -= dt;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;
      if (e.slashTimer > 0) e.slashTimer -= dt;

      const dx = (p.x + p.w/2) - (e.x + e.w/2);
      const dy = Math.abs((p.y + p.h/2) - (e.y + e.h/2));

      if (e.windupTimer > 0) {
        e.windupTimer -= dt;
        if (e.windupTimer <= 0) {
          e.slashTimer = 0.22;
          if (dy < 36 && Math.abs(dx) < 58 && !p.rolling) {
            damagePlayer(sess, 1);
          }
          e.attackCooldown = 1.05;
        }
        return;
      }

      if (dy < 52 && Math.abs(dx) < 150) {
        // Chase inside patrol bounds
        e.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 42) {
          const nextX = e.x + e.facing * 88 * dt;
          e.x = Math.max(e.patrolMin, Math.min(e.patrolMax, nextX));
        } else if (e.attackCooldown <= 0) {
          e.windupTimer = 0.34;
        }
      } else {
        e.x += e.vx * dt;
        e.facing = e.vx >= 0 ? 1 : -1;
        if (e.x < e.patrolMin) { e.x = e.patrolMin; e.vx = Math.abs(e.vx); }
        if (e.x > e.patrolMax) { e.x = e.patrolMax; e.vx = -Math.abs(e.vx); }
      }
    });
  }

  function drawPrince(ctx, p, time) {
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    ctx.save();
    if (p.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) ctx.globalAlpha = 0.5;
    ctx.translate(cx, cy);
    ctx.scale(p.facing, 1);

    if (p.rolling) {
      ctx.rotate(time * 16);
    }

    const moving = Math.abs(p.vx) > 5;
    const swing = p.onGround && moving ? Math.sin(p.animTime) * 7 : (!p.onGround ? 5 : 0);
    const breath = p.onGround && !moving ? Math.sin(time * 4) * 1.2 : 0;

    // Legs (puffy Aladdin pants + pointed boots)
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.ellipse(-4 - swing * 0.4, 10, 6, 9, -0.15, 0, Math.PI * 2);
    ctx.ellipse(4 + swing * 0.4, 10, 6, 9, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Boots
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-8 - swing * 0.5, 17, 9, 5);
    ctx.fillRect(1 + swing * 0.5, 17, 9, 5);
    ctx.beginPath();
    ctx.moveTo(10 + swing * 0.5, 17);
    ctx.lineTo(14 + swing * 0.5, 22);
    ctx.lineTo(9 + swing * 0.5, 22);
    ctx.fill();

    // Torso (white tunic + vest)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-8, -8 + breath, 16, 17);
    // Gold/red sash
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-9, 5 + breath, 18, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-3, 5 + breath, 6, 4);

    // Head
    ctx.fillStyle = '#fcd5b5';
    ctx.beginPath();
    ctx.arc(0, -14 + breath, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Flowing black hair
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-1, -16 + breath, 8, Math.PI, Math.PI * 2.05);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-7, -16 + breath);
    ctx.quadraticCurveTo(-14, -14 + Math.sin(time * 8) * 3, -16, -9 + breath);
    ctx.lineTo(-7, -11 + breath);
    ctx.fill();

    // Arm & Scimitar
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(2, -5 + breath);
    ctx.lineTo(p.slashing ? 16 : 9, p.slashing ? -6 : 3 + breath);
    ctx.stroke();

    if (p.slashing) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(10, -4, 34, -0.75, 0.55);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(9, 2 + breath);
      ctx.quadraticCurveTo(22, -6 + breath, 26, -16 + breath);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawGuard(ctx, e, time) {
    if (e.hp <= 0) return;
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(e.facing, 1);

    // Armor & legs
    ctx.fillStyle = e.hurtTimer > 0 ? '#fca5a5' : '#450a0a';
    ctx.fillRect(-9, 6, 18, 16);
    ctx.fillStyle = e.hurtTimer > 0 ? '#fee2e2' : '#991b1b';
    ctx.fillRect(-10, -10, 20, 18);
    // Gold trim
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-10, 4, 20, 3);

    // Head + Red turban
    ctx.fillStyle = '#e5b887';
    ctx.beginPath();
    ctx.arc(0, -16, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(0, -21, 9.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(5, -21, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Weapon wind-up / slash
    ctx.strokeStyle = e.windupTimer > 0 ? '#fde047' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (e.windupTimer > 0) {
      ctx.moveTo(4, -6);
      ctx.quadraticCurveTo(8, -28, 18, -32);
    } else if (e.slashTimer > 0) {
      ctx.moveTo(6, -2);
      ctx.lineTo(36, 0);
    } else {
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(20, -6, 25, -14);
    }
    ctx.stroke();

    ctx.restore();

    // HP dots above head
    for (let i = 0; i < e.maxHp; i++) {
      ctx.fillStyle = i < e.hp ? '#ef4444' : '#334155';
      ctx.fillRect(cx - (e.maxHp * 9) / 2 + i * 9, e.y - 12, 7, 5);
    }
  }

  function render(sess, ctx, width, height) {
    const ts = sess.ts;
    // Camera follows player horizontally
    const targetCam = sess.player.x - width * 0.36;
    const maxCam = Math.max(0, sess.worldW - width);
    sess.camX += (Math.max(0, Math.min(maxCam, targetCam)) - sess.camX) * 0.14;

    // Night sky background
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#070b1e');
    grad.addColorStop(0.5, '#191038');
    grad.addColorStop(1, '#090710');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Stars & crescent moon (subtle parallax)
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 97) - sess.camX * 0.12) % width;
      const sy = (i * 43) % (height * 0.45);
      ctx.fillRect(sx < 0 ? sx + width : sx, sy, (i % 3 === 0) ? 2.5 : 1.5, (i % 3 === 0) ? 2.5 : 1.5);
    }
    const moonX = width * 0.78 - sess.camX * 0.05;
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(moonX, 74, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e0f2b';
    ctx.beginPath();
    ctx.arc(moonX + 9, 69, 20, 0, Math.PI * 2);
    ctx.fill();

    // World space
    ctx.save();
    ctx.translate(-Math.round(sess.camX), -86);

    // Background stone arches
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let x = 0; x < sess.worldW; x += ts * 4) {
      ctx.fillRect(x + ts, 0, ts * 0.55, height);
    }

    // Torches (double flame amber glow)
    (sess.stage.torches || []).forEach(t => {
      const tx = t.x * ts;
      const ty = t.y * ts;
      const flicker = 0.86 + Math.sin(sess.time * 10 + t.x) * 0.14;
      const rGrad = ctx.createRadialGradient(tx, ty, 4, tx, ty, ts * 2.5 * flicker);
      rGrad.addColorStop(0, 'rgba(251, 191, 36, 0.34)');
      rGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = rGrad;
      ctx.beginPath();
      ctx.arc(tx, ty, ts * 2.5 * flicker, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#451a03';
      ctx.fillRect(tx - 3, ty + 2, 6, 18);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(tx, ty - 2, 7 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(tx, ty - 1, 3.5 * flicker, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tiles
    const startCol = Math.max(0, Math.floor(sess.camX / ts) - 1);
    const endCol = Math.min(sess.map[0].length - 1, Math.ceil((sess.camX + width) / ts) + 1);
    for (let r = 0; r < sess.map.length; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const t = sess.map[r][c];
        const x = c * ts;
        const y = r * ts;
        if (t === 1) {
          ctx.fillStyle = '#25283d';
          ctx.fillRect(x, y, ts, ts);
          ctx.strokeStyle = '#3b415e';
          ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(x + 2, y + ts / 2, ts - 4, 2);
        } else if (t === 2) {
          ctx.fillStyle = '#cbd5e1';
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(x + i * 16, y + ts);
            ctx.lineTo(x + i * 16 + 8, y + ts - 24);
            ctx.lineTo(x + i * 16 + 16, y + ts);
            ctx.fill();
          }
        } else if (t === 3) {
          const shaking = (`${r},${c}` in sess.crumbleTimers) ? (Math.sin(sess.time * 55) * 2.5) : 0;
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x + shaking, y, ts, 14);
          ctx.strokeStyle = '#f59e0b';
          ctx.strokeRect(x + shaking, y, ts, 14);
        } else if (t === 4) {
          ctx.fillStyle = sess.gateOpen ? '#10b981' : '#f59e0b';
          ctx.fillRect(x + 6, y + ts - 9, ts - 12, 9);
        } else if (t === 5) {
          if (!sess.gateOpen) {
            ctx.fillStyle = '#64748b';
            for (let i = 6; i < ts; i += 10) {
              ctx.fillRect(x + i, y - ts * 0.6, 4, ts * 1.6);
            }
          }
        } else if (t === 6) {
          ctx.fillStyle = sess.gateOpen ? '#f59e0b' : '#475569';
          ctx.fillRect(x + 4, y - 10, ts - 8, ts + 10);
          ctx.fillStyle = sess.gateOpen ? '#fef3c7' : '#1e293b';
          ctx.fillRect(x + 11, y - 3, ts - 22, ts + 1);
        } else if (t === 7) {
          // Guillotine blade
          const cycle = (sess.time * 1.35 + c * 0.55) % 2.2;
          const down = cycle > 0.9 && cycle < 1.35;
          const bladeY = down ? y + 4 : y - ts * 1.1;
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(x + 10, bladeY, ts - 20, 34);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(x + 10, bladeY + 29, ts - 20, 5);
        } else if (t === 8) {
          // Periodic pop-up spikes
          const cycle = (sess.time * 1.15 + c * 0.4) % 2.4;
          const active = cycle > 1.15 && cycle < 1.95;
          const h = active ? 24 : 5;
          ctx.fillStyle = active ? '#f87171' : '#64748b';
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(x + i * 16, y + ts);
            ctx.lineTo(x + i * 16 + 8, y + ts - h);
            ctx.lineTo(x + i * 16 + 16, y + ts);
            ctx.fill();
          }
        }
      }
    }

    // Entities
    sess.enemies.forEach(e => drawGuard(ctx, e, sess.time));
    drawPrince(ctx, sess.player, sess.time);
    ctx.restore();

    // Top mini progress bar inside canvas
    const prog = Math.max(0, Math.min(1, sess.player.x / Math.max(1, sess.worldW - ts * 2)));
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(16, 12, width - 32, 6);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(16, 12, (width - 32) * prog, 6);
  }

  return { createSession, step, render, hasNearbyEnemy };
})();
