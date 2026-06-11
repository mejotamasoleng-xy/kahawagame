/**
 * KAHAWA BUI: SECOND CHANCE
 * Core Game Script
 */

class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        this.load.json('dialogues', 'data/dialogues.json');
        this.load.json('menu', 'data/menu.json');
        createPlaceholders(this);
    }

    create() {
        this.scene.start('MainMenuScene');
    }
}

class MainMenuScene extends Phaser.Scene {
    constructor() {
        super('MainMenuScene');
    }

    create() {
        const landingPage = document.getElementById('landing-page');
        const exploreBtn = document.getElementById('btn-explore');

        exploreBtn.onclick = () => {
            landingPage.classList.add('hidden');
            this.scene.start('WorldScene');
        };

        document.getElementById('btn-menu').onclick = () => {
            showMenu(this.cache.json.get('menu'));
        };

        document.getElementById('btn-info').onclick = () => {
            document.getElementById('info-overlay').classList.remove('hidden');
        };

        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.onclick = (e) => {
                e.target.parentElement.classList.add('hidden');
            };
        });
    }
}

class WorldScene extends Phaser.Scene {
    constructor() {
        super('WorldScene');
        this.dialogData = null;
        this.player = null;
        this.cursors = null;
        this.wasd = null;
        this.interactKey = null;
        this.npcs = null;
        this.infoPoints = null;
        this.joystickActive = false;
        this.joystickForce = 0;
        this.joystickAngle = 0;
        this.isMobile = false;
        
        // Achievement tracking
        this.visitedNPCs = new Set();
        this.visitedInfos = new Set();
        this.achievements = JSON.parse(localStorage.getItem('kahawa_achievements') || '{}');
    }

    create() {
        this.dialogData = this.cache.json.get('dialogues');
        this.isMobile = !this.sys.game.device.os.desktop;
        
        this.physics.world.setBounds(0, 0, 1600, 1200);
        this.add.tileSprite(800, 600, 1600, 1200, 'grass');

        this.createGerbang(100, 100);
        this.createHalaman(400, 400);
        this.createIndoor(1000, 700);
        this.createOutdoor(1300, 400);

        this.player = this.physics.add.sprite(150, 150, 'player');
        this.player.setCollideWorldBounds(true);

        this.cameras.main.setBounds(0, 0, 1600, 1200);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,A,S,D');
        this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

        this.npcs = this.physics.add.staticGroup();
        this.infoPoints = this.physics.add.staticGroup();
        this.walls = this.physics.add.staticGroup();

        this.setupEntities();

        this.physics.add.collider(this.player, this.walls);
        this.physics.add.collider(this.player, this.npcs);

        if (this.isMobile) {
            this.setupMobileControls();
        }
    }

    setupMobileControls() {
        const x = 120;
        const y = this.cameras.main.height - 120;
        const base = this.add.circle(0, 0, 60, 0x888888, 0.5).setScrollFactor(0);
        const thumb = this.add.circle(0, 0, 30, 0xcccccc, 0.8).setScrollFactor(0);
        const joystickContainer = this.add.container(x, y, [base, thumb]).setScrollFactor(0).setDepth(100);
        
        this.input.on('pointerdown', (pointer) => {
            if (pointer.x < 400) {
                joystickContainer.x = pointer.x;
                joystickContainer.y = pointer.y;
                this.joystickActive = true;
            }
        });

        this.input.on('pointermove', (pointer) => {
            if (this.joystickActive && pointer.isDown) {
                const dist = Phaser.Math.Distance.Between(joystickContainer.x, joystickContainer.y, pointer.x, pointer.y);
                const angle = Phaser.Math.Angle.Between(joystickContainer.x, joystickContainer.y, pointer.x, pointer.y);
                const maxDist = 60;
                const clampedDist = Math.min(dist, maxDist);
                thumb.x = Math.cos(angle) * clampedDist;
                thumb.y = Math.sin(angle) * clampedDist;
                this.joystickForce = clampedDist / maxDist;
                this.joystickAngle = angle;
            }
        });

        this.input.on('pointerup', () => {
            this.joystickActive = false;
            thumb.x = 0;
            thumb.y = 0;
            this.joystickForce = 0;
        });

        const btnX = this.cameras.main.width - 80;
        const btnY = this.cameras.main.height - 80;
        const interactBtn = this.add.circle(btnX, btnY, 40, 0xffcc00, 0.8).setScrollFactor(0).setDepth(100).setInteractive();
        this.add.text(btnX, btnY, 'E', { font: '24px Pixel', fill: '#000000' }).setOrigin(0.5).setScrollFactor(0).setDepth(101);
        interactBtn.on('pointerdown', () => { this.checkInteraction(); });
    }

    createGerbang(x, y) {
        this.add.text(x, y, "LAPAS KELAS IIB DOMPU", { font: "20px Pixel", fill: "#ffffff", backgroundColor: "#000000" });
        this.add.text(x, y + 30, "Selamat datang di Kahawa Bui.", { font: "14px Pixel", fill: "#ffff00" });
    }

    createHalaman(x, y) {
        // Area Terbuka, Bersih, Ramah
        for(let i=0; i<5; i++) {
            this.add.image(x + i*120, y - 100, 'tree');
            this.add.image(x + i*120 + 60, y + 200, 'flower');
        }
    }

    createIndoor(x, y) {
        for(let i=0; i<8; i++) {
            for(let j=0; j<6; j++) {
                this.add.image(x + i*64, y + j*64, 'floor');
            }
        }
        const barCoords = [{x: 0, y: 0}, {x: 1, y: 0}, {x: 2, y: 0}, {x: 3, y: 0}, {x: 0, y: 1}, {x: 0, y: 2}];
        barCoords.forEach(c => {
            this.add.image(x + c.x*64, y + c.y*64, 'bar');
            this.walls.create(x + c.x*64, y + c.y*64, 'bar').setVisible(false).refreshBody();
        });
        this.add.image(x + 300, y + 200, 'table_wood');
        this.add.image(x + 300, y + 160, 'sofa'); // Satu sofa
        this.add.image(x + 260, y + 200, 'chair_green');
        this.add.image(x + 340, y + 200, 'chair_green');
        this.add.image(x + 300, y + 240, 'chair_green');

        // Mesin Espresso & Grinder on bar
        this.add.image(x + 64, y, 'espresso_machine');
        this.add.image(x + 128, y, 'grinder');
        const board = this.infoPoints.create(x + 100, y - 40, 'table_wood').setScale(0.5);
        board.setData('type', 'menu_board');
    }

    createOutdoor(x, y) {
        const tables = [{x: x, y: y}, {x: x + 150, y: y}, {x: x, y: y + 150}, {x: x + 150, y: y + 150}];
        tables.forEach(t => {
            this.add.image(t.x, t.y, 'table_wood');
            this.add.image(t.x - 40, t.y, 'chair_green');
            this.add.image(t.x + 40, t.y, 'chair_green');
            this.add.image(t.x, t.y - 40, 'chair_green');
            this.add.image(t.x, t.y + 40, 'chair_green');
            
            // Hanging Lamp Effect (Yellow Glow)
            const lamp = this.add.image(t.x, t.y - 60, 'lamp_glow');
            this.tweens.add({
                targets: lamp,
                alpha: 0.4,
                duration: 1500,
                yoyo: true,
                repeat: -1
            });
        });
    }

    setupEntities() {
        this.createNPC(200, 200, 'penjaga_gerbang', 'npc_staff');
        this.createNPC(500, 500, 'pak_bisri', 'npc_staff');
        this.createNPC(1032, 732, 'joshua', 'npc_barista');
        this.createNPC(1100, 732, 'bagus', 'npc_barista');
        this.createNPC(1032, 800, 'bima', 'npc_barista');
        this.createNPC(1200, 800, 'glen', 'npc_kitchen');
        this.createNPC(1300, 800, 'alfin', 'npc_sales');
        this.createNPC(1350, 800, 'mondi', 'npc_sales');
        this.createNPC(600, 400, 'pak_lancur', 'npc_staff');
        this.createNPC(700, 400, 'pak_arya', 'npc_staff');
        this.createInfoPoint(300, 300, 'halaman_info');
        this.createInfoPoint(1400, 300, 'tambora_corner');
        this.createInfoPoint(1100, 1000, 'sejarah_cerita');
    }

    createNPC(x, y, id, texture) {
        const npc = this.npcs.create(x, y, texture);
        npc.setData('id', id);
        npc.setData('type', 'npc');
        npc.refreshBody();
        this.add.text(x, y - 40, this.dialogData.npcs[id].name, { font: "10px Pixel", fill: "#ffffff" }).setOrigin(0.5);
    }

    createInfoPoint(x, y, id) {
        const point = this.infoPoints.create(x, y, 'table_wood').setScale(0.3).setTint(0x00ff00);
        point.setData('id', id);
        point.setData('type', 'info');
        point.refreshBody();
    }

    update() {
        if (!this.player) return;
        if (activeDialogue) {
            this.player.setVelocity(0, 0);
            return;
        }

        let vx = 0;
        let vy = 0;
        const speed = 200;

        if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -speed;
        else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = speed;
        if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -speed;
        else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = speed;

        if (this.joystickActive) {
            vx = Math.cos(this.joystickAngle) * speed * this.joystickForce;
            vy = Math.sin(this.joystickAngle) * speed * this.joystickForce;
        }

        this.player.setVelocity(vx, vy);

        if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
            this.checkInteraction();
        }
    }

    checkInteraction() {
        if (activeDialogue) return;
        const range = 64;
        let nearest = null;
        let minDist = range;
        [this.npcs, this.infoPoints].forEach(group => {
            group.getChildren().forEach(child => {
                const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, child.x, child.y);
                if (dist < minDist) { minDist = dist; nearest = child; }
            });
        });
        if (nearest) { this.handleInteraction(nearest); }
    }

    handleInteraction(entity) {
        const type = entity.getData('type');
        const id = entity.getData('id');

        if (type === 'menu_board') {
            showMenu(this.cache.json.get('menu'));
            this.unlockAchievement('Sahabat Kahawa', 'Menjelajahi area kafe.');
        } else if (type === 'npc') {
            this.startDialogue(this.dialogData.npcs[id].name, this.dialogData.npcs[id].dialogues);
            this.visitedNPCs.add(id);
            if (this.visitedNPCs.size === Object.keys(this.dialogData.npcs).length) {
                this.unlockAchievement('Mengenal Kahawa', 'Berbicara dengan seluruh tim Kahawa Bui.');
            }
        } else if (type === 'info') {
            this.startDialogue("Informasi", this.dialogData.info_points[id]);
            this.visitedInfos.add(id);
            if (id === 'tambora_corner') this.unlockAchievement('Pecinta Tambora', 'Membaca seluruh fakta kopi Tambora.');
            if (this.visitedInfos.size === Object.keys(this.dialogData.info_points).length) {
                this.unlockAchievement('Secangkir Harapan', 'Menyelesaikan seluruh cerita Kahawa Bui.');
            }
        }
    }

    unlockAchievement(title, desc) {
        if (this.achievements[title]) return;
        this.achievements[title] = true;
        localStorage.setItem('kahawa_achievements', JSON.stringify(this.achievements));
        
        const notif = document.getElementById('achievement-notif');
        const titleEl = document.getElementById('achievement-title');
        titleEl.innerText = title;
        notif.classList.remove('hidden');
        setTimeout(() => { notif.classList.add('hidden'); }, 3000);
    }

    startDialogue(name, textArray) {
        activeDialogue = textArray;
        currentDialogIndex = 0;
        const box = document.getElementById('dialogue-box');
        const nameEl = document.getElementById('dialogue-name');
        const textEl = document.getElementById('dialogue-text');
        nameEl.innerText = name;
        textEl.innerText = activeDialogue[currentDialogIndex];
        box.classList.remove('hidden');

        const next = () => {
            currentDialogIndex++;
            if (currentDialogIndex < activeDialogue.length) {
                textEl.innerText = activeDialogue[currentDialogIndex];
            } else {
                box.classList.add('hidden');
                activeDialogue = null;
                document.removeEventListener('keydown', keyNext);
                box.onclick = null;
            }
        };
        const keyNext = (e) => { if (e.key === 'e' || e.key === 'E') next(); };
        document.addEventListener('keydown', keyNext);
        box.onclick = next;
    }
}

const config = {
    type: Phaser.CANVAS,
    parent: 'game-container',
    width: 800,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
    },
    scene: [BootScene, MainMenuScene, WorldScene],
    pixelArt: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
};

let game = new Phaser.Game(config);
let activeDialogue = null;
let currentDialogIndex = 0;

function createPlaceholders(scene) {
    let graphics = scene.make.graphics({ x: 0, y: 0, add: false });
    graphics.fillStyle(0xd2b48c, 1);
    graphics.fillRect(0, 0, 32, 48);
    graphics.fillStyle(0x000000, 1);
    graphics.fillRect(8, 8, 4, 4);
    graphics.fillRect(20, 8, 4, 4);
    graphics.generateTexture('player', 32, 48);
    graphics.clear();

    const npcColors = { 'staff': 0x34495e, 'barista': 0x27ae60, 'kitchen': 0xe67e22, 'sales': 0x9b59b6 };
    Object.keys(npcColors).forEach(key => {
        graphics.fillStyle(npcColors[key], 1);
        graphics.fillRect(0, 0, 32, 48);
        graphics.fillStyle(0xffffff, 1);
        graphics.fillRect(8, 8, 4, 4);
        graphics.fillRect(20, 8, 4, 4);
        graphics.generateTexture('npc_' + key, 32, 48);
        graphics.clear();
    });

    graphics.fillStyle(0x3e2723, 1);
    graphics.fillRect(0, 0, 64, 64);
    graphics.lineStyle(2, 0x4e342e, 1);
    graphics.strokeRect(0, 0, 64, 64);
    graphics.generateTexture('floor', 64, 64);
    graphics.clear();

    graphics.fillStyle(0x2d5a27, 1);
    graphics.fillRect(0, 0, 64, 64);
    graphics.fillStyle(0x3d6a37, 1);
    graphics.fillRect(10, 10, 4, 4);
    graphics.fillRect(40, 30, 4, 4);
    graphics.generateTexture('grass', 64, 64);
    graphics.clear();

    graphics.fillStyle(0x5d4037, 1);
    graphics.fillRect(0, 0, 64, 64);
    graphics.lineStyle(4, 0x3e2723, 1);
    graphics.strokeRect(0, 0, 64, 64);
    graphics.generateTexture('bar', 64, 64);
    graphics.clear();

    graphics.fillStyle(0x2e7d32, 1);
    graphics.fillRect(4, 4, 24, 24);
    graphics.generateTexture('chair_green', 32, 32);
    graphics.clear();

    graphics.fillStyle(0x795548, 1);
    graphics.fillRect(0, 0, 48, 48);
    graphics.generateTexture('table_wood', 48, 48);
    graphics.clear();

    // Tree placeholder
    graphics.fillStyle(0x2e7d32, 1);
    graphics.fillCircle(16, 16, 16);
    graphics.fillStyle(0x5d4037, 1);
    graphics.fillRect(14, 28, 4, 10);
    graphics.generateTexture('tree', 32, 40);
    graphics.clear();

    // Flower placeholder
    graphics.fillStyle(0xff4081, 1);
    graphics.fillCircle(4, 4, 3);
    graphics.fillStyle(0x4caf50, 1);
    graphics.fillRect(3, 7, 2, 4);
    graphics.generateTexture('flower', 8, 12);
    graphics.clear();

    // Lamp glow placeholder
    graphics.fillStyle(0xffff00, 0.6);
    graphics.fillCircle(16, 16, 16);
    graphics.generateTexture('lamp_glow', 32, 32);
    graphics.clear();

    // Espresso Machine
    graphics.fillStyle(0x333333, 1);
    graphics.fillRect(4, 4, 24, 24);
    graphics.fillStyle(0x00ffff, 1);
    graphics.fillRect(8, 20, 16, 4);
    graphics.generateTexture('espresso_machine', 32, 32);
    graphics.clear();

    // Grinder
    graphics.fillStyle(0x222222, 1);
    graphics.fillRect(8, 2, 16, 28);
    graphics.fillStyle(0x444444, 1);
    graphics.fillRect(6, 15, 20, 5);
    graphics.generateTexture('grinder', 32, 32);
    graphics.clear();

    // Sofa
    graphics.fillStyle(0x5d4037, 1);
    graphics.fillRect(2, 8, 28, 20);
    graphics.fillStyle(0x4e342e, 1);
    graphics.fillRect(2, 2, 28, 6);
    graphics.generateTexture('sofa', 32, 32);
    graphics.clear();
}

function showMenu(data) {
    const container = document.getElementById('menu-content');
    container.innerHTML = '';
    Object.keys(data).forEach(category => {
        const catTitle = document.createElement('div');
        catTitle.className = 'menu-category';
        catTitle.innerHTML = `<h3>${category.replace('_', ' ').toUpperCase()}</h3>`;
        container.appendChild(catTitle);
        data[category].forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'menu-item';
            itemDiv.innerHTML = `<span>${item.name}</span><span>${item.price}</span>`;
            container.appendChild(itemDiv);
            const descDiv = document.createElement('div');
            descDiv.className = 'menu-item-desc';
            descDiv.innerText = item.description;
            container.appendChild(descDiv);
        });
    });
    document.getElementById('menu-overlay').classList.remove('hidden');
}