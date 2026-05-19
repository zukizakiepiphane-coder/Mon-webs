// Simple fireworks overlay (client-side, no dependencies)
(function() {
    const canvas = document.getElementById('fireworks');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;

    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
        w = canvas.clientWidth || window.innerWidth;
        h = canvas.clientHeight || window.innerHeight;
        canvas.width = Math.floor(w * DPR);
        canvas.height = Math.floor(h * DPR);
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const rand = (a, b) => a + Math.random() * (b - a);

    const particles = [];
    const shells = [];

    function spawnShell() {
        const x = rand(w * 0.2, w * 0.8);
        const y = h + 10;
        const targetX = x + rand(-w * 0.15, w * 0.15);
        const targetY = h * rand(0.25, 0.55);
        const color = pickColor();

        shells.push({
            x,
            y,
            vx: (targetX - x) / rand(35, 55),
            vy: (targetY - y) / rand(35, 55),
            targetX,
            targetY,
            color,
            life: 90
        });
    }

    const colors = [
        [255, 45, 149],
        [0, 212, 255],
        [124, 255, 107],
        [255, 208, 0],
        [255, 120, 210]
    ];

    function pickColor() {
        const c = colors[Math.floor(Math.random() * colors.length)];
        return { r: c[0], g: c[1], b: c[2] };
    }

    function explode(shell) {
        const count = Math.floor(rand(35, 55));
        const baseV = rand(2.2, 4.2);
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + rand(-0.25, 0.25);
            const v = baseV * rand(0.7, 1.35);
            particles.push({
                x: shell.x,
                y: shell.y,
                vx: Math.cos(ang) * v,
                vy: Math.sin(ang) * v,
                r: shell.color.r,
                g: shell.color.g,
                b: shell.color.b,
                alpha: 1,
                decay: rand(0.015, 0.03),
                size: rand(1.6, 2.9),
                gravity: rand(0.03, 0.07)
            });
        }
    }

    function step() {
        ctx.clearRect(0, 0, w, h);

        // spawn shells
        if (Math.random() < 0.07) spawnShell();

        // shells
        for (let i = shells.length - 1; i >= 0; i--) {
            const s = shells[i];
            s.x += s.vx;
            s.y += s.vy;
            s.life--;

            // explode near target or when life ends
            const dx = s.x - s.targetX;
            const dy = s.y - s.targetY;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < 300 || s.life <= 0) {
                explode(s);
                shells.splice(i, 1);
            }
        }

        // particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.vy += p.gravity;
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }

            ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${Math.max(0, p.alpha)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }

        requestAnimationFrame(step);
    }

    // Start after first user interaction (avoid wasting on autoplay restrictions)
    let started = false;

    function startOnce() {
        if (started) return;
        started = true;
        requestAnimationFrame(step);
        window.removeEventListener('pointerdown', startOnce);
        window.removeEventListener('keydown', startOnce);
    }

    window.addEventListener('pointerdown', startOnce, { once: false });
    window.addEventListener('keydown', startOnce, { once: false });
})();