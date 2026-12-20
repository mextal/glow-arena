
import Phaser from "phaser";

class GlowArena extends Phaser.Scene {
  constructor() {
    super("GlowArena");
  }

  create() {
    const W = 800;
    const H = 600;

    this.scorePlayer = 0;
    this.scoreEnemy = 0;
    this.gameOver = false;

    // Фон
    this.add.rectangle(400, 300, W, H, 0x080d20);

    // Арена
    const graphics = this.add.graphics();
    graphics.lineStyle(4, 0x00dfff, 0.8);
    graphics.strokeRoundedRect(25, 20, 750, 560, 22);

    graphics.lineStyle(2, 0x315b91, 0.8);
    graphics.lineBetween(25, 300, 775, 300);
    graphics.strokeCircle(400, 300, 75);

    // Ворота
    graphics.lineStyle(6, 0xff35c8);
    graphics.lineBetween(285, 20, 515, 20);

    graphics.lineStyle(6, 0x00eaff);
    graphics.lineBetween(285, 580, 515, 580);

    // Счёт
    this.scoreText = this.add.text(400, 300, "0 : 0", {
      fontSize: "30px",
      color: "#ffffff",
      fontStyle: "bold"
    }).setOrigin(0.5).setAlpha(0.55);

    // Ракетки
    this.enemy = this.add.circle(400, 110, 29, 0xff35c8);
    this.enemy.setStrokeStyle(5, 0xffa4e8);

    this.player = this.add.circle(400, 490, 30, 0x00cfff);
    this.player.setStrokeStyle(5, 0xa2f7ff);

    // Шайба
    this.puck = this.add.circle(400, 300, 15, 0xffffff);
    this.puck.setStrokeStyle(4, 0x8beeff);

    this.vx = 220;
    this.vy = 260;

    this.input.on("pointermove", pointer => {
      this.player.x = Phaser.Math.Clamp(pointer.x, 60, 740);
      this.player.y = Phaser.Math.Clamp(pointer.y, 330, 540);
    });
  }

  update(time, delta) {
    if (this.gameOver) return;

    const dt = Math.min(delta / 1000, 0.033);

    // Движение шайбы
    this.puck.x += this.vx * dt;
    this.puck.y += this.vy * dt;

    // Боковые стены
    if (this.puck.x < 45 || this.puck.x > 755) {
      this.vx *= -1;
      this.puck.x = Phaser.Math.Clamp(this.puck.x, 45, 755);
    }

    // Соперник следует за шайбой
    this.enemy.x += (this.puck.x - this.enemy.x) * Math.min(1, dt * 2.5);
    this.enemy.x = Phaser.Math.Clamp(this.enemy.x, 60, 740);

    // Соперник двигается по своей половине
    this.enemy.y += (115 - this.enemy.y) * Math.min(1, dt * 2);

    // Столкновение с ракетками
    this.hitPaddle(this.player, 30, 1);
    this.hitPaddle(this.enemy, 29, -1);

    // Гол в верхние ворота
    if (this.puck.y < 20 && this.puck.x > 285 && this.puck.x < 515) {
      this.scorePlayer++;
      this.updateScore();
      this.resetPuck(1);
      return;
    }

    // Гол в нижние ворота
    if (this.puck.y > 580 && this.puck.x > 285 && this.puck.x < 515) {
      this.scoreEnemy++;
      this.updateScore();
      this.resetPuck(-1);
      return;
    }

    // Отскок от верхней и нижней стенок вне ворот
    if (this.puck.y < 45 || this.puck.y > 555) {
      this.vy *= -1;
      this.puck.y = Phaser.Math.Clamp(this.puck.y, 45, 555);
    }
  }

  hitPaddle(paddle, radius, direction) {
    const dx = this.puck.x - paddle.x;
    const dy = this.puck.y - paddle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < radius + 15 && dy * direction > 0) {
      const angle = Math.atan2(dy, dx);

      this.vx = Math.cos(angle) * 300;
      this.vy = Math.sin(angle) * 300;

      this.puck.x = paddle.x + Math.cos(angle) * (radius + 16);
      this.puck.y = paddle.y + Math.sin(angle) * (radius + 16);
    }
  }

  updateScore() {
    this.scoreText.setText(`${this.scorePlayer} : ${this.scoreEnemy}`);
  }

  resetPuck(direction) {
    this.puck.setPosition(400, 300);
    this.vx = Phaser.Math.Between(-150, 150);
    this.vy = 260 * direction;
  }
}

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: "game",
  backgroundColor: "#080d20",
  scene: GlowArena,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

new Phaser.Game(config);

// Управление главным меню

const menuScreen = document.getElementById("menuScreen");
const infoScreen = document.getElementById("infoScreen");
const menuToggle = document.getElementById("menuToggle");

document.getElementById("playButton").addEventListener("click", () => {
  menuScreen.classList.add("hidden");
  infoScreen.classList.add("hidden");
  menuToggle.style.display = "inline-block";
});

menuToggle.addEventListener("click", () => {
  menuScreen.classList.remove("hidden");
  menuToggle.style.display = "none";
});

function showInfo(title, content) {
  menuScreen.classList.add("hidden");
  infoScreen.classList.remove("hidden");

  document.getElementById("infoTitle").textContent = title;
  document.getElementById("infoContent").innerHTML = content;
}

document.getElementById("profileButton").addEventListener("click", () => {
  showInfo("МОЙ ПРОФИЛЬ", `
    Игрок: Новичок<br>
    Уровень: 1<br>
    Статус: Онлайн<br>
    Рейтинг: Пока не определён
  `);
});

document.getElementById("statsButton").addEventListener("click", () => {
  showInfo("СТАТИСТИКА", `
    Сыграно матчей: 0<br>
    Победы: 0<br>
    Поражения: 0<br>
    Забито голов: 0
  `);
});

document.getElementById("friendsButton").addEventListener("click", () => {
  showInfo("ДРУЗЬЯ", `
    Список друзей пока пуст.<br>
    Онлайн-приглашения добавим на следующем этапе!
  `);
});

document.getElementById("backButton").addEventListener("click", () => {
  infoScreen.classList.add("hidden");
  menuScreen.classList.remove("hidden");
});

// Подключение Telegram Mini App

const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();

  const user = tg.initDataUnsafe?.user;

  if (user) {
    const playerName =
      user.first_name +
      (user.last_name ? " " + user.last_name : "");

    document.querySelector(".menu-card h2").textContent =
      playerName;

    document.querySelector(".player-level").textContent =
      "ИГРОК TELEGRAM · УРОВЕНЬ 1";

    // Показываем аватар Telegram, если он доступен
    if (user.photo_url) {
      const avatar = document.querySelector(".avatar");
      avatar.textContent = "";
      avatar.style.backgroundImage = `url("${user.photo_url}")`;
      avatar.style.backgroundSize = "cover";
      avatar.style.backgroundPosition = "center";
    }

    console.log("Telegram user:", user);
  }
}
