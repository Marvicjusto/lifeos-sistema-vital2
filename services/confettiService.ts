
// Motor de Confeti basado en Canvas (Sin dependencias externas)
export class ConfettiEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: any[] = [];
  private animationId: number | null = null;

  private colors = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899'];

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;
    this.canvas = document.createElement('canvas');
    this.canvas.style.position = 'fixed';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.pointerEvents = 'none';
    this.canvas.style.zIndex = '9999';
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private resize() {
    if (this.canvas) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
  }

  // Explosión grande centrada (Default)
  public blast() {
    if (!this.canvas) this.init();
    
    const particleCount = 150;
    const origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    for (let i = 0; i < particleCount; i++) {
      this.particles.push(this.createParticle(origin.x, origin.y, 20));
    }

    if (!this.animationId) this.animate();
  }

  // Explosión pequeña localizada (Para checkboxes individuales)
  public miniBlast(x: number, y: number) {
     if (!this.canvas) this.init();
     const particleCount = 30;
     for (let i = 0; i < particleCount; i++) {
      this.particles.push(this.createParticle(x, y, 10, 4));
    }
    if (!this.animationId) this.animate();
  }

  // Explosión GRANDE localizada (Para completar todo el motor)
  public blastAt(x: number, y: number) {
    if (!this.canvas) this.init();
    
    // Más partículas y mayor velocidad que miniBlast
    const particleCount = 120;
    for (let i = 0; i < particleCount; i++) {
      this.particles.push(this.createParticle(x, y, 25, 7)); // Mayor dispersión
    }

    if (!this.animationId) this.animate();
  }

  // NUEVO: Feedback visual de puntos (OPTIMIZADO PARA VISIBILIDAD)
  public popPoints(x: number, y: number, amount: number) {
    if (typeof document === 'undefined') return;
    
    const el = document.createElement('div');
    const isPositive = amount > 0;
    el.innerText = isPositive ? `+${amount}` : `${amount}`;
    
    // Estilos "Fondito" para que se vea bien
    el.style.position = 'fixed';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    
    // Colores más oscuros sobre fondo blanco para contraste
    el.style.color = isPositive ? '#059669' : '#dc2626'; // Emerald-600 / Red-600
    el.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
    el.style.fontWeight = '900';
    el.style.fontSize = '28px'; 
    el.style.fontFamily = '"JetBrains Mono", monospace';
    el.style.padding = '8px 16px';
    el.style.borderRadius = '50px';
    el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)';
    el.style.zIndex = '100000'; // Encima de todos los modales
    el.style.pointerEvents = 'none';
    el.style.border = isPositive ? '2px solid #34d399' : '2px solid #f87171';
    
    // Estado inicial
    el.style.transform = 'translate(-50%, -50%) scale(0.8)';
    el.style.opacity = '0';
    
    // Transición MUY LENTA (2.5 segundos) para poder leerlo
    el.style.transition = 'transform 2.5s cubic-bezier(0.19, 1, 0.22, 1), opacity 0.3s ease-out';
    
    document.body.appendChild(el);

    // Trigger animation frame
    requestAnimationFrame(() => {
       // Movimiento hacia arriba suave
       el.style.transform = 'translate(-50%, -180px) scale(1.1)'; 
       el.style.opacity = '1';
    });

    // Fade out al final
    setTimeout(() => {
        el.style.transition = 'opacity 0.5s ease-out';
        el.style.opacity = '0';
    }, 2000);

    setTimeout(() => {
       if(document.body.contains(el)) document.body.removeChild(el);
    }, 2600);
  }

  private createParticle(x: number, y: number, velocityScale: number, radiusBase: number = 6) {
    return {
        x: x,
        y: y,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        radius: Math.random() * radiusBase + 2,
        velocity: {
          x: (Math.random() - 0.5) * velocityScale,
          y: (Math.random() - 0.5) * velocityScale - (velocityScale * 0.2) // Tendencia hacia arriba
        },
        gravity: 0.25,
        drag: 0.95,
        alpha: 1
      };
  }

  private animate() {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles = this.particles.filter(p => p.alpha > 0.01);

    this.particles.forEach(p => {
      p.velocity.x *= p.drag;
      p.velocity.y *= p.drag;
      p.velocity.y += p.gravity;
      
      p.x += p.velocity.x;
      p.y += p.velocity.y;
      p.alpha -= 0.01;

      if (this.ctx) {
        this.ctx.globalAlpha = p.alpha;
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1;
      }
    });

    if (this.particles.length > 0) {
      this.animationId = requestAnimationFrame(() => this.animate());
    } else {
      this.animationId = null;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

export const ConfettiService = new ConfettiEngine();
