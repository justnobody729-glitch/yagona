import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  speed: number;
  angle: number;
}

interface Enemy {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  speed: number;
}

interface Bullet {
  x: number;
  y: number;
  dx: number;
  dy: number;
  speed: number;
  radius: number;
  fromPlayer: boolean;
}

const Game = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!gameStarted || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const keys: { [key: string]: boolean } = {};
    const mouse = { x: 0, y: 0, clicked: false };

    const player: Player = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      width: 30,
      height: 30,
      health: 100,
      maxHealth: 100,
      speed: 4,
      angle: 0
    };

    const enemies: Enemy[] = [];
    const bullets: Bullet[] = [];
    let lastShot = 0;
    const shootDelay = 200;
    let enemySpawnTimer = 0;
    const enemySpawnDelay = 2000;

    // Event listeners
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseDown = () => {
      mouse.clicked = true;
    };

    const handleMouseUp = () => {
      mouse.clicked = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);

    // Spawn enemy
    const spawnEnemy = () => {
      const side = Math.floor(Math.random() * 4);
      let x = 0, y = 0;

      switch (side) {
        case 0: // top
          x = Math.random() * canvas.width;
          y = -30;
          break;
        case 1: // right
          x = canvas.width + 30;
          y = Math.random() * canvas.height;
          break;
        case 2: // bottom
          x = Math.random() * canvas.width;
          y = canvas.height + 30;
          break;
        case 3: // left
          x = -30;
          y = Math.random() * canvas.height;
          break;
      }

      enemies.push({
        x,
        y,
        width: 25,
        height: 25,
        health: 50,
        speed: 1.5
      });
    };

    // Game loop
    let animationId: number;
    let lastTime = performance.now();

    const gameLoop = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      // Clear canvas
      ctx.fillStyle = '#2d3436';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 50) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // Update player movement
      if (keys['w'] || keys['arrowup']) player.y -= player.speed;
      if (keys['s'] || keys['arrowdown']) player.y += player.speed;
      if (keys['a'] || keys['arrowleft']) player.x -= player.speed;
      if (keys['d'] || keys['arrowright']) player.x += player.speed;

      // Keep player in bounds
      player.x = Math.max(player.width / 2, Math.min(canvas.width - player.width / 2, player.x));
      player.y = Math.max(player.height / 2, Math.min(canvas.height - player.height / 2, player.y));

      // Update player angle
      player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

      // Shooting
      if (mouse.clicked && currentTime - lastShot > shootDelay) {
        bullets.push({
          x: player.x,
          y: player.y,
          dx: Math.cos(player.angle),
          dy: Math.sin(player.angle),
          speed: 8,
          radius: 4,
          fromPlayer: true
        });
        lastShot = currentTime;
      }

      // Spawn enemies
      enemySpawnTimer += deltaTime;
      if (enemySpawnTimer > enemySpawnDelay) {
        spawnEnemy();
        enemySpawnTimer = 0;
      }

      // Update enemies
      enemies.forEach((enemy, index) => {
        const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
        enemy.x += Math.cos(angle) * enemy.speed;
        enemy.y += Math.sin(angle) * enemy.speed;

        // Check collision with player
        if (
          Math.abs(player.x - enemy.x) < (player.width + enemy.width) / 2 &&
          Math.abs(player.y - enemy.y) < (player.height + enemy.height) / 2
        ) {
          player.health -= 0.5;
          if (player.health <= 0) {
            setGameOver(true);
          }
        }

        // Draw enemy
        ctx.save();
        ctx.translate(enemy.x, enemy.y);
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
        
        // Enemy health bar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(-enemy.width / 2, -enemy.height / 2 - 10, enemy.width, 4);
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-enemy.width / 2, -enemy.height / 2 - 10, (enemy.health / 50) * enemy.width, 4);
        ctx.restore();
      });

      // Update bullets
      bullets.forEach((bullet, index) => {
        bullet.x += bullet.dx * bullet.speed;
        bullet.y += bullet.dy * bullet.speed;

        // Remove bullets out of bounds
        if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
          bullets.splice(index, 1);
          return;
        }

        // Check collision with enemies
        if (bullet.fromPlayer) {
          enemies.forEach((enemy, enemyIndex) => {
            const dist = Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y);
            if (dist < bullet.radius + enemy.width / 2) {
              enemy.health -= 25;
              bullets.splice(index, 1);
              
              if (enemy.health <= 0) {
                enemies.splice(enemyIndex, 1);
                setScore(prev => prev + 100);
                setKills(prev => prev + 1);
              }
            }
          });
        }

        // Draw bullet
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw player
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);
      
      // Player body
      ctx.fillStyle = '#3498db';
      ctx.fillRect(-player.width / 2, -player.height / 2, player.width, player.height);
      
      // Gun
      ctx.fillStyle = '#34495e';
      ctx.fillRect(player.width / 2 - 5, -3, 20, 6);
      
      ctx.restore();

      // Draw crosshair
      ctx.strokeStyle = '#ecf0f1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mouse.x - 10, mouse.y);
      ctx.lineTo(mouse.x + 10, mouse.y);
      ctx.moveTo(mouse.x, mouse.y - 10);
      ctx.lineTo(mouse.x, mouse.y + 10);
      ctx.stroke();

      if (!gameOver) {
        animationId = requestAnimationFrame(gameLoop);
      }
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
    };
  }, [gameStarted, gameOver]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setKills(0);
  };

  const restartGame = () => {
    setGameOver(false);
    setScore(0);
    setKills(0);
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center space-y-6 p-8">
          <h1 className="text-6xl font-bold text-primary mb-4">BATTLE ARENA</h1>
          <p className="text-xl text-muted-foreground mb-8">O'q otish o'yini - Harakatlanish: WASD, Otish: Sichqoncha</p>
          <div className="space-y-4">
            <Button onClick={startGame} size="lg" className="text-xl px-12 py-6">
              O'yinni Boshlash
            </Button>
            <div className="text-sm text-muted-foreground space-y-2">
              <p>🎮 WASD yoki o'q tugmalari - Harakat</p>
              <p>🎯 Sichqoncha - Nishonga olish</p>
              <p>🔫 Chap tugma - Otish</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-900">
      <canvas ref={canvasRef} className="w-full h-full cursor-none" />
      
      {/* HUD */}
      <div className="absolute top-4 left-4 space-y-2">
        <div className="bg-black/50 backdrop-blur-sm px-4 py-2 rounded-lg">
          <p className="text-primary font-bold text-xl">Ball: {score}</p>
        </div>
        <div className="bg-black/50 backdrop-blur-sm px-4 py-2 rounded-lg">
          <p className="text-destructive font-bold text-xl">O'ldirilganlar: {kills}</p>
        </div>
      </div>

      <div className="absolute top-4 right-4">
        <Button variant="outline" onClick={() => navigate('/')}>
          Chiqish
        </Button>
      </div>

      {/* Game Over */}
      {gameOver && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-background/95 p-8 rounded-lg text-center space-y-4 max-w-md">
            <h2 className="text-4xl font-bold text-destructive">O'YIN TUGADI!</h2>
            <div className="space-y-2 text-xl">
              <p className="text-foreground">Yakuniy Ball: <span className="text-primary font-bold">{score}</span></p>
              <p className="text-foreground">O'ldirilganlar: <span className="text-destructive font-bold">{kills}</span></p>
            </div>
            <div className="space-x-4 pt-4">
              <Button onClick={restartGame} size="lg">
                Qayta O'ynash
              </Button>
              <Button variant="outline" onClick={() => navigate('/')} size="lg">
                Bosh Sahifa
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game;
