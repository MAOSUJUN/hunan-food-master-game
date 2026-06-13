// ===== Phaser 3 辣椒炒肉 手势烹饪游戏 MVP =====

const GAME_W = 1280;
const GAME_H = 720;

// ===== 任务清单定义 =====
const TASKS_PREP = [
    { id: 'grab_pepper', name: '取青椒', gesture: '抓取', icon: '🫑', target: 'pepper' },
    { id: 'chop_pepper', name: '切青椒', gesture: '切菜', icon: '🔪', target: 'pepper' },
    { id: 'grab_meat', name: '取肉', gesture: '抓取', icon: '🥩', target: 'meat' },
    { id: 'chop_meat', name: '切肉', gesture: '切菜', icon: '🔪', target: 'meat' },
    { id: 'marinate', name: '腌肉', gesture: '搅拌', icon: '🥣', target: 'meat' },
];

const TASKS_COOK = [
    { id: 'add_oil', name: '加油', gesture: '倒入', icon: '🫒', target: 'oil' },
    { id: 'add_garlic', name: '油热取大蒜', gesture: '抓取', icon: '🧄', target: 'garlic' },
    { id: 'add_meat', name: '取肉下锅', gesture: '抓取', icon: '🥩', target: 'meat_cooked' },
    { id: 'add_pepper', name: '取青椒下锅', gesture: '抓取', icon: '🫑', target: 'pepper_cooked' },
    { id: 'add_seasoning', name: '倒调料', gesture: '倒入', icon: '🧂', target: 'seasoning' },
];

// ===== 纹理生成工具函数 =====
function generateTextures(scene) {
    // --- 手部纹理 ---
    // 张开手（手掌）
    const handOpenGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    handOpenGfx.fillStyle(0xFFD5B8);
    handOpenGfx.fillRoundedRect(0, 0, 60, 80, { tl: 15, tr: 15, bl: 10, br: 10 });
    // 手指
    for (let i = 0; i < 5; i++) {
        handOpenGfx.fillStyle(0xFFD5B8);
        handOpenGfx.fillRoundedRect(5 + i * 12, -35, 10, 40, 5);
    }
    handOpenGfx.generateTexture('hand_open', 60, 90);
    handOpenGfx.destroy();

    // 抓取手（半握拳）
    const handGrabGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    handGrabGfx.fillStyle(0xFFD5B8);
    handGrabGfx.fillRoundedRect(5, 15, 50, 50, 15);
    for (let i = 0; i < 5; i++) {
        handGrabGfx.fillStyle(0xFFC8A0);
        handGrabGfx.fillRoundedRect(5 + i * 11, 5, 9, 30, 4);
    }
    handGrabGfx.generateTexture('hand_grab', 60, 70);
    handGrabGfx.destroy();

    // 点击手（食指伸出）
    const handTapGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    handTapGfx.fillStyle(0xFFD5B8);
    handTapGfx.fillRoundedRect(5, 20, 50, 45, 12);
    handTapGfx.fillStyle(0xFFD5B8);
    handTapGfx.fillRoundedRect(22, -20, 10, 45, 5); // 食指
    // 其他手指弯曲
    for (let i = 0; i < 4; i++) {
        handTapGfx.fillStyle(0xFFC8A0);
        handTapGfx.fillRoundedRect(5 + i * 12, 10, 9, 20, 4);
    }
    handTapGfx.generateTexture('hand_tap', 60, 70);
    handTapGfx.destroy();

    // 切菜手
    const handChopGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    handChopGfx.fillStyle(0xFFD5B8);
    handChopGfx.fillRoundedRect(5, 10, 50, 45, 12);
    for (let i = 0; i < 5; i++) {
        handChopGfx.fillStyle(0xFFD5B8);
        handChopGfx.fillRoundedRect(3 + i * 12, -15, 10, 30, 5);
    }
    handChopGfx.generateTexture('hand_chop', 60, 65);
    handChopGfx.destroy();

    // 搅拌手
    const handStirGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    handStirGfx.fillStyle(0xFFD5B8);
    handStirGfx.fillRoundedRect(5, 10, 50, 45, 12);
    for (let i = 0; i < 5; i++) {
        handStirGfx.fillStyle(0xFFC8A0);
        handStirGfx.fillRoundedRect(5 + i * 11, -5, 9, 25, 4);
    }
    handStirGfx.generateTexture('hand_stir', 60, 60);
    handStirGfx.destroy();

    // 颠锅手
    const handTossGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    handTossGfx.fillStyle(0xFFD5B8);
    handTossGfx.fillRoundedRect(0, 0, 55, 45, 10);
    for (let i = 0; i < 5; i++) {
        handTossGfx.fillStyle(0xFFC8A0);
        handTossGfx.fillRoundedRect(3 + i * 11, 15, 9, 35, 4);
    }
    handTossGfx.generateTexture('hand_toss', 60, 55);
    handTossGfx.destroy();

    // 倒入瓶子
    const pourGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    pourGfx.fillStyle(0x8B4513);
    pourGfx.fillRect(20, 0, 20, 15);
    pourGfx.fillStyle(0xDEB887);
    pourGfx.fillRoundedRect(10, 15, 40, 50, 8);
    pourGfx.fillStyle(0xFF6347);
    pourGfx.fillRoundedRect(12, 17, 36, 30, 6);
    pourGfx.fillStyle(0xFFD700);
    pourGfx.fillRect(25, 55, 10, 10);
    pourGfx.generateTexture('pour_bottle', 60, 70);
    pourGfx.destroy();

    // --- 食材纹理 ---
    // 青椒
    const pepperGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    pepperGfx.fillStyle(0x4CAF50);
    pepperGfx.fillRoundedRect(5, 0, 50, 70, 20);
    pepperGfx.fillStyle(0x66BB6A);
    pepperGfx.fillRoundedRect(5, 0, 30, 70, { tl: 20, tr: 0, bl: 20, br: 0 });
    pepperGfx.fillStyle(0x388E3C);
    pepperGfx.fillRoundedRect(15, 0, 15, 25, 10);
    pepperGfx.generateTexture('pepper', 60, 75);
    pepperGfx.destroy();

    // 切好的青椒（条状）
    const pepperChoppedGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    for (let i = 0; i < 6; i++) {
        pepperChoppedGfx.fillStyle(0x4CAF50);
        pepperChoppedGfx.fillRoundedRect(2, i * 12 + 2, 56, 8, 3);
        pepperChoppedGfx.fillStyle(0x81C784);
        pepperChoppedGfx.fillRoundedRect(2, i * 12 + 2, 40, 8, 3);
    }
    pepperChoppedGfx.generateTexture('pepper_chopped', 60, 75);
    pepperChoppedGfx.destroy();

    // 猪肉（生）
    const meatGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    meatGfx.fillStyle(0xFF8A80);
    meatGfx.fillRoundedRect(0, 0, 70, 50, 12);
    meatGfx.fillStyle(0xFFB74D);
    meatGfx.fillRoundedRect(0, 0, 70, 15, { tl: 12, tr: 12, bl: 0, br: 0 });
    // 脂肪纹理
    meatGfx.fillStyle(0xFFFFFF);
    meatGfx.fillRoundedRect(5, 8, 15, 5, 2);
    meatGfx.fillRoundedRect(25, 5, 12, 4, 2);
    meatGfx.fillRoundedRect(45, 10, 18, 4, 2);
    meatGfx.generateTexture('meat', 70, 55);
    meatGfx.destroy();

    // 切好的肉（肉片）
    const meatChoppedGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    for (let i = 0; i < 5; i++) {
        meatChoppedGfx.fillStyle(0xFF8A80);
        meatChoppedGfx.fillRoundedRect(i * 13, 10, 12, 40, 4);
        meatChoppedGfx.fillStyle(0xFFB74D);
        meatChoppedGfx.fillRoundedRect(i * 13 + 2, 10, 8, 10, 2);
    }
    meatChoppedGfx.generateTexture('meat_chopped', 70, 55);
    meatChoppedGfx.destroy();

    // 腌制肉（酱色）
    const meatMarinatedGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    for (let i = 0; i < 5; i++) {
        meatMarinatedGfx.fillStyle(0xD84315);
        meatMarinatedGfx.fillRoundedRect(i * 13, 10, 12, 40, 4);
        meatMarinatedGfx.fillStyle(0xBF360C);
        meatMarinatedGfx.fillRoundedRect(i * 13 + 2, 10, 8, 35, 3);
    }
    meatMarinatedGfx.fillStyle(0x5D4037);
    meatMarinatedGfx.fillRoundedRect(10, 5, 50, 10, 4);
    meatMarinatedGfx.generateTexture('meat_marinated', 70, 55);
    meatMarinatedGfx.destroy();

    // 大蒜
    const garlicGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    garlicGfx.fillStyle(0xFFFDE7);
    garlicGfx.fillCircle(30, 28, 25);
    garlicGfx.fillStyle(0xE8D5B7);
    garlicGfx.fillCircle(30, 28, 18);
    garlicGfx.fillStyle(0xD7CCC8);
    garlicGfx.fillCircle(30, 20, 8);
    garlicGfx.generateTexture('garlic', 60, 55);
    garlicGfx.destroy();

    // 油瓶
    const oilGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    oilGfx.fillStyle(0xFFB300);
    oilGfx.fillRoundedRect(15, 5, 30, 55, 8);
    oilGfx.fillStyle(0xFFC107);
    oilGfx.fillRoundedRect(15, 5, 30, 35, { tl: 8, tr: 8, bl: 0, br: 0 });
    oilGfx.fillStyle(0x8D6E00);
    oilGfx.fillRect(22, 0, 16, 12);
    oilGfx.fillStyle(0x795548);
    oilGfx.fillRect(22, -5, 16, 10);
    oilGfx.generateTexture('oil_bottle', 60, 65);
    oilGfx.destroy();

    // 调料瓶
    const seasoningGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    seasoningGfx.fillStyle(0x5D4037);
    seasoningGfx.fillRoundedRect(12, 8, 36, 50, 6);
    seasoningGfx.fillStyle(0x8D6E63);
    seasoningGfx.fillRoundedRect(14, 10, 32, 30, 4);
    seasoningGfx.fillStyle(0x3E2723);
    seasoningGfx.fillRect(18, 0, 24, 12);
    seasoningGfx.generateTexture('seasoning', 60, 60);
    seasoningGfx.destroy();

    // 炒锅
    const wokGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    wokGfx.fillStyle(0x37474F);
    wokGfx.fillEllipse(75, 50, 150, 70);
    wokGfx.fillStyle(0x455A64);
    wokGfx.fillEllipse(75, 48, 130, 55);
    wokGfx.fillStyle(0x546E7A);
    wokGfx.fillEllipse(75, 46, 110, 40);
    // 锅柄
    wokGfx.fillStyle(0x5D4037);
    wokGfx.fillRoundedRect(140, 35, 40, 12, 4);
    wokGfx.generateTexture('wok', 185, 75);
    wokGfx.destroy();

    // 砧板
    const boardGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    boardGfx.fillStyle(0xDEB887);
    boardGfx.fillRoundedRect(0, 0, 180, 30, 8);
    boardGfx.fillStyle(0xD2A36D);
    boardGfx.fillRoundedRect(2, 2, 176, 26, 6);
    // 纹理线条
    boardGfx.lineStyle(1, 0xC49A5C, 0.3);
    for (let i = 0; i < 5; i++) {
        boardGfx.lineBetween(10, 5 + i * 5, 170, 5 + i * 5);
    }
    boardGfx.generateTexture('board', 180, 30);
    boardGfx.destroy();

    // 菜刀
    const knifeGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    knifeGfx.fillStyle(0xB0BEC5);
    knifeGfx.fillRoundedRect(0, 0, 20, 55, 4);
    knifeGfx.fillStyle(0x90A4AE);
    knifeGfx.fillTriangle(0, 0, 20, 0, 10, -10);
    knifeGfx.fillStyle(0x5D4037);
    knifeGfx.fillRoundedRect(5, 55, 10, 25, 4);
    knifeGfx.generateTexture('knife', 20, 80);
    knifeGfx.destroy();

    // 碗
    const bowlGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    bowlGfx.fillStyle(0xFFFFFF);
    bowlGfx.fillEllipse(35, 30, 70, 40);
    bowlGfx.fillStyle(0xF5F5F5);
    bowlGfx.fillEllipse(35, 28, 60, 32);
    bowlGfx.lineStyle(2, 0xE0E0E0);
    bowlGfx.strokeEllipse(35, 30, 70, 40);
    bowlGfx.generateTexture('bowl', 70, 50);
    bowlGfx.destroy();

    // 盘子
    const plateGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    plateGfx.fillStyle(0xFFFFFF);
    plateGfx.fillEllipse(50, 20, 100, 30);
    plateGfx.fillStyle(0xFAFAFA);
    plateGfx.fillEllipse(50, 18, 80, 20);
    plateGfx.lineStyle(2, 0xE0E0E0);
    plateGfx.strokeEllipse(50, 20, 100, 30);
    plateGfx.generateTexture('plate', 100, 40);
    plateGfx.destroy();

    // 完成菜
    const dishGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    dishGfx.fillStyle(0xFFFFFF);
    dishGfx.fillEllipse(60, 25, 120, 35);
    dishGfx.fillStyle(0x4CAF50);
    for (let i = 0; i < 5; i++) dishGfx.fillRoundedRect(15 + i * 20, 10, 14, 20, 3);
    dishGfx.fillStyle(0xD84315);
    for (let i = 0; i < 4; i++) dishGfx.fillRoundedRect(20 + i * 22, 8, 16, 18, 3);
    dishGfx.fillStyle(0xFFB300);
    dishGfx.fillCircle(40, 15, 3);
    dishGfx.fillCircle(60, 12, 3);
    dishGfx.fillCircle(80, 14, 3);
    dishGfx.generateTexture('dish_done', 120, 50);
    dishGfx.destroy();

    // 锅铲
    const spatulaGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    spatulaGfx.fillStyle(0x5D4037);
    spatulaGfx.fillRoundedRect(3, 0, 8, 60, 3);
    spatulaGfx.fillStyle(0x78909C);
    spatulaGfx.fillRoundedRect(0, 55, 14, 20, 3);
    spatulaGfx.generateTexture('spatula', 14, 75);
    spatulaGfx.destroy();

    // 背景装饰
    const bgTileGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    bgTileGfx.fillStyle(0xFFF8E1);
    bgTileGfx.fillRect(0, 0, 100, 100);
    bgTileGfx.lineStyle(1, 0xFFE0B2, 0.5);
    for (let i = 0; i < 5; i++) { bgTileGfx.lineBetween(0, i * 20, 100, i * 20); bgTileGfx.lineBetween(i * 20, 0, i * 20, 100); }
    bgTileGfx.generateTexture('bg_tile', 100, 100);
    bgTileGfx.destroy();

    // 火花粒子
    const sparkGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    sparkGfx.fillStyle(0xFFD54F);
    sparkGfx.fillCircle(4, 4, 4);
    sparkGfx.generateTexture('spark', 8, 8);
    sparkGfx.destroy();
}

// ===== 主菜单场景 =====
class MenuScene extends Phaser.Scene {
    constructor() { super('MenuScene'); }

    create() {
        generateTextures(this);

        // 背景
        this.add.tileSprite(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 'bg_tile');

        // 标题
        this.add.text(GAME_W / 2, 80, '🌶️ 辣椒炒肉', {
            fontSize: '52px', fontFamily: 'Microsoft YaHei', color: '#D84315',
            fontStyle: 'bold', stroke: '#FFF', strokeThickness: 4
        }).setOrigin(0.5);

        this.add.text(GAME_W / 2, 140, '手势烹饪游戏', {
            fontSize: '24px', fontFamily: 'Microsoft YaHei', color: '#795548'
        }).setOrigin(0.5);

        // 菜单选项
        this.menuItems = [
            { text: '🎮 开始游戏', scene: 'PrepScene', y: 300 },
            { text: '📖 菜谱', scene: 'RecipeScene', y: 420 },
        ];
        this.selectedIndex = 0;

        this.menuTexts = [];
        this.menuItems.forEach((item, i) => {
            const t = this.add.text(GAME_W / 2, item.y, item.text, {
                fontSize: '32px', fontFamily: 'Microsoft YaHei', color: i === 0 ? '#FF6D00' : '#8D6E63',
                fontStyle: 'bold'
            }).setOrigin(0.5);
            this.menuTexts.push(t);
        });

        // 手势提示
        this.add.text(GAME_W / 2, 550, '👆 用「点击」手势确认选择', {
            fontSize: '18px', fontFamily: 'Microsoft YaHei', color: '#A1887F'
        }).setOrigin(0.5);

        this.add.text(GAME_W / 2, 590, '⌨️ 键盘A/D切换选项', {
            fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#BCAAA4'
        }).setOrigin(0.5);

        // 底部装饰
        const decorGfx = this.add.graphics();
        decorGfx.fillStyle(0xFFCC80, 0.3);
        decorGfx.fillRoundedRect(GAME_W / 2 - 200, GAME_H - 60, 400, 40, 20);

        this.add.text(GAME_W / 2, GAME_H - 40, '湖南名菜 · 鲜辣可口', {
            fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#BF360C'
        }).setOrigin(0.5);

        // 输入
        this.keyA = this.input.keyboard.addKey('A');
        this.keyD = this.input.keyboard.addKey('D');
        this.keyW = this.input.keyboard.addKey('W');
        this.keyS = this.input.keyboard.addKey('S');
        this.keyUp = this.input.keyboard.addKey('UP');
        this.keyDown = this.input.keyboard.addKey('DOWN');
        this.keyEnter = this.input.keyboard.addKey('ENTER');

        this.lastGestureTap = false;
        this.tapCooldown = 0;
    }

    update(time, delta) {
        // 键盘切换
        if (Phaser.Input.Keyboard.JustDown(this.keyA) || Phaser.Input.Keyboard.JustDown(this.keyUp)) {
            this.selectedIndex = (this.selectedIndex - 1 + this.menuItems.length) % this.menuItems.length;
        }
        if (Phaser.Input.Keyboard.JustDown(this.keyD) || Phaser.Input.Keyboard.JustDown(this.keyDown)) {
            this.selectedIndex = (this.selectedIndex + 1) % this.menuItems.length;
        }

        // 更新高亮
        this.menuTexts.forEach((t, i) => {
            t.setColor(i === this.selectedIndex ? '#FF6D00' : '#8D6E63');
            t.setScale(i === this.selectedIndex ? 1.1 : 1.0);
        });

        // 手势确认
        if (this.tapCooldown > 0) { this.tapCooldown -= delta; }
        const isTapGesture = window.gestureStable === '点击' && window.gestureConfidence > 0.5;

        if (isTapGesture && !this.lastGestureTap && this.tapCooldown <= 0) {
            this.tapCooldown = 1000;
            this.confirmSelection();
        }
        this.lastGestureTap = isTapGesture;

        // 键盘确认
        if (Phaser.Input.Keyboard.JustDown(this.keyEnter) || Phaser.Input.Keyboard.JustDown(this.keyW)) {
            this.confirmSelection();
        }
    }

    confirmSelection() {
        const selected = this.menuItems[this.selectedIndex];
        if (selected.scene) {
            this.cameras.main.fadeOut(400, 0, 0, 0);
            this.time.delayedCall(400, () => {
                this.scene.start(selected.scene);
            });
        }
    }
}

// ===== 菜谱场景 =====
class RecipeScene extends Phaser.Scene {
    constructor() { super('RecipeScene'); }

    create() {
        this.add.tileSprite(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 'bg_tile');

        // 标题
        this.add.text(GAME_W / 2, 40, '📖 辣椒炒肉 · 菜谱', {
            fontSize: '36px', fontFamily: 'Microsoft YaHei', color: '#D84315', fontStyle: 'bold'
        }).setOrigin(0.5);

        // 科普介绍
        const intro = [
            '辣椒炒肉是湖南省最经典的家常名菜，',
            '以鲜辣咸香著称，几乎每个湖南家庭都会做。',
            '核心食材：青辣椒 + 猪五花肉。',
            '灵魂在于大火快炒，辣椒与肉汁完美融合。',
            '',
            '—— 制作流程 ——',
        ].join('\n');
        this.add.text(GAME_W / 2, 110, intro, {
            fontSize: '18px', fontFamily: 'Microsoft YaHei', color: '#5D4037',
            lineSpacing: 8, align: 'center'
        }).setOrigin(0.5, 0);

        // 步骤
        const steps = [
            { num: '❶', title: '备菜', detail: '青椒切滚刀块\n五花肉切薄片\n肉片加酱油+料酒腌制' },
            { num: '❷', title: '炒菜', detail: '热锅凉油\n先炒肉片至变色盛出\n爆香蒜末\n下青椒翻炒\n倒回肉片\n加酱油盐调味' },
            { num: '❸', title: '装盘', detail: '大火收汁\n装盘上桌\n配一碗热米饭！' },
        ];

        steps.forEach((step, i) => {
            const x = 180 + i * 380;
            const y = 300;

            // 步骤卡片
            const card = this.add.graphics();
            card.fillStyle(0xFFFFFF, 0.9);
            card.fillRoundedRect(x - 150, y - 30, 300, 280, 16);
            card.lineStyle(2, 0xFFCC80);
            card.strokeRoundedRect(x - 150, y - 30, 300, 280, 16);

            this.add.text(x, y, step.num, {
                fontSize: '40px', color: '#FF6D00'
            }).setOrigin(0.5);

            this.add.text(x, y + 45, step.title, {
                fontSize: '24px', fontFamily: 'Microsoft YaHei', color: '#D84315', fontStyle: 'bold'
            }).setOrigin(0.5);

            this.add.text(x, y + 90, step.detail, {
                fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#5D4037',
                lineSpacing: 6, align: 'center'
            }).setOrigin(0.5, 0);
        });

        // 小贴士
        this.add.text(GAME_W / 2, 610, '💡 小贴士：青椒要选皮薄肉厚的湖南本地螺丝椒，炒出来才够味！', {
            fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#795548'
        }).setOrigin(0.5);

        // 返回按钮
        const backBtn = this.add.text(GAME_W / 2, 670, '← 返回主菜单（点击手势）', {
            fontSize: '20px', fontFamily: 'Microsoft YaHei', color: '#FF6D00'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        backBtn.on('pointerdown', () => this.scene.start('MenuScene'));

        this.keyEnter = this.input.keyboard.addKey('ENTER');
        this.lastGestureTap = false;
        this.tapCooldown = 0;
    }

    update(time, delta) {
        if (this.tapCooldown > 0) { this.tapCooldown -= delta; }
        const isTapGesture = window.gestureStable === '点击' && window.gestureConfidence > 0.5;
        if (isTapGesture && !this.lastGestureTap && this.tapCooldown <= 0) {
            this.scene.start('MenuScene');
        }
        this.lastGestureTap = isTapGesture;
        if (Phaser.Input.Keyboard.JustDown(this.keyEnter)) this.scene.start('MenuScene');
    }
}

// ===== 备菜区场景 =====
class PrepScene extends Phaser.Scene {
    constructor() { super('PrepScene'); }

    create() {
        this.add.tileSprite(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 'bg_tile');

        // 场景标题
        this.add.text(GAME_W / 2, 25, '🔪 备菜区', {
            fontSize: '32px', fontFamily: 'Microsoft YaHei', color: '#D84315', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.currentTaskIndex = 0;
        this.tasks = TASKS_PREP;
        this.taskProgress = 0; // 0-100
        this.isCompleting = false;
        this.gestureHoldTime = 0;
        this.requiredHoldTime = 1500; // 1.5秒保持手势完成任务

        // 食材状态
        this.ingredientStates = {
            pepper: 'raw',     // raw -> chopped
            meat: 'raw',       // raw -> chopped -> marinated
        };

        // 渲染场景元素
        this.createUI();
        this.createIngredients();
        this.updateTaskDisplay();

        // 输入
        this.keyEnter = this.input.keyboard.addKey('ENTER');
        this.lastGesture = '';
    }

    createUI() {
        // 任务清单面板
        const panelGfx = this.add.graphics();
        panelGfx.fillStyle(0xFFFFFF, 0.9);
        panelGfx.fillRoundedRect(GAME_W - 280, 60, 260, 400, 12);
        panelGfx.lineStyle(2, 0xFFCC80);
        panelGfx.strokeRoundedRect(GAME_W - 280, 60, 260, 400, 12);

        this.add.text(GAME_W - 150, 75, '📋 任务清单', {
            fontSize: '20px', fontFamily: 'Microsoft YaHei', color: '#D84315', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.taskTexts = [];
        this.tasks.forEach((task, i) => {
            const y = 110 + i * 55;
            const icon = this.add.text(GAME_W - 260, y, task.icon, { fontSize: '24px' });
            const name = this.add.text(GAME_W - 230, y + 2, task.name, {
                fontSize: '18px', fontFamily: 'Microsoft YaHei', color: '#8D6E63'
            });
            const gesture = this.add.text(GAME_W - 230, y + 24, `手势: ${task.gesture}`, {
                fontSize: '13px', fontFamily: 'Microsoft YaHei', color: '#BCAAA4'
            });
            this.taskTexts.push({ icon, name, gesture, task });
        });

        // 进度条背景
        this.progressBarBg = this.add.graphics();
        this.progressBarBg.fillStyle(0xE0E0E0);
        this.progressBarBg.fillRoundedRect(GAME_W / 2 - 200, 120, 400, 20, 10);

        this.progressBar = this.add.graphics();
        this.progressText = this.add.text(GAME_W / 2, 110, '', {
            fontSize: '14px', fontFamily: 'Microsoft YaHei', color: '#5D4037'
        }).setOrigin(0.5);

        // 手势指示器
        this.gestureHint = this.add.text(GAME_W / 2, 150, '', {
            fontSize: '22px', fontFamily: 'Microsoft YaHei', color: '#FF6D00', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.gestureStatus = this.add.text(GAME_W / 2, 180, '', {
            fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#795548'
        }).setOrigin(0.5);
    }

    createIngredients() {
        // 砧板
        this.board = this.add.image(GAME_W / 2 - 200, GAME_H - 200, 'board');
        this.add.image(GAME_W / 2 - 200, GAME_H - 240, 'knife').setScale(1.5);

        // 青椒
        this.pepper = this.add.image(GAME_W / 2 - 200, GAME_H - 310, 'pepper').setScale(1.3);
        this.pepperChopped = this.add.image(GAME_W / 2 - 200, GAME_H - 300, 'pepper_chopped').setScale(1.2).setVisible(false);

        // 肉
        this.meat = this.add.image(GAME_W / 2 - 200, GAME_H - 310, 'meat').setScale(1.2).setVisible(false);
        this.meatChopped = this.add.image(GAME_W / 2 - 200, GAME_H - 300, 'meat_chopped').setScale(1.2).setVisible(false);

        // 腌制碗
        this.bowl = this.add.image(GAME_W / 2 + 150, GAME_H - 250, 'bowl').setScale(1.5);
        this.meatMarinated = this.add.image(GAME_W / 2 + 150, GAME_H - 260, 'meat_marinated').setScale(1.0).setVisible(false);

        // 标签
        this.add.text(GAME_W / 2 - 200, GAME_H - 360, '砧板', { fontSize: '14px', fontFamily: 'Microsoft YaHei', color: '#8D6E63' }).setOrigin(0.5);
        this.add.text(GAME_W / 2 + 150, GAME_H - 300, '腌制碗', { fontSize: '14px', fontFamily: 'Microsoft YaHei', color: '#8D6E63' }).setOrigin(0.5);

        // 手部指示
        this.handSprite = this.add.image(GAME_W / 2, GAME_H - 100, 'hand_open').setScale(1.5).setVisible(false);
    }

    updateTaskDisplay() {
        // 更新进度条
        const progress = this.currentTaskIndex / this.tasks.length;
        this.progressBar.clear();
        this.progressBar.fillStyle(0x66BB6A);
        this.progressBar.fillRoundedRect(GAME_W / 2 - 200, 120, 400 * progress, 20, 10);
        this.progressText.setText(`进度: ${this.currentTaskIndex}/${this.tasks.length}`);

        // 高亮当前任务
        this.taskTexts.forEach((item, i) => {
            if (i < this.currentTaskIndex) {
                item.name.setColor('#66BB6A');
                item.gesture.setColor('#81C784');
            } else if (i === this.currentTaskIndex) {
                item.name.setColor('#FF6D00');
                item.name.setFontStyle('bold');
                item.gesture.setColor('#FF6D00');
            } else {
                item.name.setColor('#8D6E63');
                item.gesture.setColor('#BCAAA4');
            }
        });

        // 更新食材显示
        this.updateIngredientDisplay();

        // 当前任务提示
        if (this.currentTaskIndex < this.tasks.length) {
            const task = this.tasks[this.currentTaskIndex];
            this.gestureHint.setText(`请做「${task.gesture}」手势完成: ${task.name}`);
            this.gestureStatus.setText(`检测中... (保持${(this.requiredHoldTime/1000).toFixed(1)}秒)`);
        } else {
            this.gestureHint.setText('✅ 备菜完成！');
            this.gestureStatus.setText('请用「点击」手势进入炒菜区');
        }
    }

    updateIngredientDisplay() {
        const st = this.ingredientStates;

        // 青椒
        if (st.pepper === 'raw') {
            this.pepper.setVisible(true);
            this.pepperChopped.setVisible(false);
        } else {
            this.pepper.setVisible(false);
            this.pepperChopped.setVisible(true);
        }

        // 肉
        if (st.meat === 'raw') {
            this.meat.setVisible(true);
            this.meatChopped.setVisible(false);
            this.meatMarinated.setVisible(false);
        } else if (st.meat === 'chopped') {
            this.meat.setVisible(false);
            this.meatChopped.setVisible(true);
            this.meatMarinated.setVisible(false);
        } else if (st.meat === 'marinated') {
            this.meat.setVisible(false);
            this.meatChopped.setVisible(false);
            this.meatMarinated.setVisible(true);
        }
    }

    update(time, delta) {
        if (this.currentTaskIndex >= this.tasks.length) {
            // 备菜完成，等待点击进入炒菜区
            const isTap = window.gestureStable === '点击' && window.gestureConfidence > 0.5;
            if (isTap || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
                this.cameras.main.fadeOut(400, 0, 0, 0);
                this.time.delayedCall(400, () => {
                    // 传递状态
                    this.scene.start('CookScene', { ingredientStates: this.ingredientStates });
                });
            }
            return;
        }

        const task = this.tasks[this.currentTaskIndex];
        const gesture = task.gesture;
        const isCorrectGesture = window.gestureStable === gesture && window.gestureConfidence > 0.4;

        // 更新手势显示
        this.gestureStatus.setText(
            isCorrectGesture
                ? `✅ 检测到「${gesture}」！保持中... ${((this.gestureHoldTime / this.requiredHoldTime) * 100).toFixed(0)}%`
                : `检测中... 当前手势: ${window.gestureStable} (需要: ${gesture})`
        );

        // 手部动画
        this.updateHandAnimation(task, isCorrectGesture);

        if (isCorrectGesture) {
            this.gestureHoldTime += delta;
            if (this.gestureHoldTime >= this.requiredHoldTime) {
                this.completeCurrentTask();
            }
        } else {
            this.gestureHoldTime = Math.max(0, this.gestureHoldTime - delta * 2);
        }
    }

    updateHandAnimation(task, isActive) {
        const targetX = this.getTaskTargetX(task);
        const targetY = GAME_H - 100;
        this.handSprite.setVisible(true);
        this.handSprite.x = targetX;
        this.handSprite.y = targetY;

        // 手势对应的手型
        switch (task.gesture) {
            case '抓取': this.handSprite.setTexture('hand_grab'); break;
            case '切菜': this.handSprite.setTexture('hand_chop'); break;
            case '搅拌': this.handSprite.setTexture('hand_stir'); break;
            default: this.handSprite.setTexture('hand_open');
        }

        // 动画
        if (isActive) {
            this.handSprite.setAlpha(1);
            this.handSprite.setScale(1.5 + Math.sin(this.time.now / 200) * 0.1);
            if (task.gesture === '切菜') {
                this.handSprite.y = targetY + Math.sin(this.time.now / 150) * 20;
            } else if (task.gesture === '搅拌') {
                this.handSprite.x = targetX + Math.cos(this.time.now / 300) * 30;
                this.handSprite.y = targetY + Math.sin(this.time.now / 300) * 20;
            }
        } else {
            this.handSprite.setAlpha(0.5);
            this.handSprite.setScale(1.3);
        }
    }

    getTaskTargetX(task) {
        if (task.target === 'pepper') return GAME_W / 2 - 200;
        if (task.target === 'meat' && this.currentTaskIndex < 3) return GAME_W / 2 - 200;
        return GAME_W / 2 + 150; // 腌制碗
    }

    completeCurrentTask() {
        const task = this.tasks[this.currentTaskIndex];

        // 更新食材状态
        if (task.id === 'chop_pepper') this.ingredientStates.pepper = 'chopped';
        if (task.id === 'chop_meat') this.ingredientStates.meat = 'chopped';
        if (task.id === 'marinate') this.ingredientStates.meat = 'marinated';

        // 完成特效
        this.showCompleteEffect();

        this.gestureHoldTime = 0;
        this.currentTaskIndex++;

        // 播放完成音效感（闪烁）
        this.cameras.main.flash(300, 255, 255, 200);

        this.updateTaskDisplay();
    }

    showCompleteEffect() {
        const task = this.tasks[this.currentTaskIndex];
        const x = this.getTaskTargetX(task);
        const y = GAME_H - 200;

        const checkmark = this.add.text(x, y, '✅', { fontSize: '40px' }).setOrigin(0.5);
        this.tweens.add({
            targets: checkmark,
            y: y - 80,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => checkmark.destroy()
        });
    }
}

// ===== 炒菜区场景 =====
class CookScene extends Phaser.Scene {
    constructor() { super('CookScene'); }

    init(data) {
        this.ingredientStates = data.ingredientStates || { pepper: 'chopped', meat: 'marinated' };
    }

    create() {
        this.add.tileSprite(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 'bg_tile');

        // 标题
        this.add.text(GAME_W / 2, 25, '🍳 炒菜区', {
            fontSize: '32px', fontFamily: 'Microsoft YaHei', color: '#D84315', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.currentTaskIndex = 0;
        this.tasks = TASKS_COOK;
        this.gestureHoldTime = 0;
        this.requiredHoldTime = 1500;
        this.isCooking = false;
        this.cookTimer = 0;
        this.tossingPrompt = false;
        this.tossingDone = false;

        // 炒菜子状态
        this.wokHasOil = false;
        this.wokHasGarlic = false;
        this.wokHasMeat = false;
        this.wokHasPepper = false;
        this.wokHasSeasoning = false;

        this.createUI();
        this.createCookingArea();
        this.updateTaskDisplay();

        this.keyEnter = this.input.keyboard.addKey('ENTER');
        this.lastGesture = '';
    }

    createUI() {
        // 任务清单面板
        const panelGfx = this.add.graphics();
        panelGfx.fillStyle(0xFFFFFF, 0.9);
        panelGfx.fillRoundedRect(GAME_W - 280, 60, 260, 400, 12);
        panelGfx.lineStyle(2, 0xFFCC80);
        panelGfx.strokeRoundedRect(GAME_W - 280, 60, 260, 400, 12);

        this.add.text(GAME_W - 150, 75, '📋 炒菜清单', {
            fontSize: '20px', fontFamily: 'Microsoft YaHei', color: '#D84315', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.taskTexts = [];
        this.tasks.forEach((task, i) => {
            const y = 110 + i * 55;
            const icon = this.add.text(GAME_W - 260, y, task.icon, { fontSize: '24px' });
            const name = this.add.text(GAME_W - 230, y + 2, task.name, {
                fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#8D6E63'
            });
            const gesture = this.add.text(GAME_W - 230, y + 22, `手势: ${task.gesture}`, {
                fontSize: '12px', fontFamily: 'Microsoft YaHei', color: '#BCAAA4'
            });
            this.taskTexts.push({ icon, name, gesture, task });
        });

        // 进度条
        this.progressBarBg = this.add.graphics();
        this.progressBarBg.fillStyle(0xE0E0E0);
        this.progressBarBg.fillRoundedRect(GAME_W / 2 - 200, 120, 400, 20, 10);

        this.progressBar = this.add.graphics();
        this.progressText = this.add.text(GAME_W / 2, 110, '', {
            fontSize: '14px', fontFamily: 'Microsoft YaHei', color: '#5D4037'
        }).setOrigin(0.5);

        // 手势提示
        this.gestureHint = this.add.text(GAME_W / 2, 150, '', {
            fontSize: '22px', fontFamily: 'Microsoft YaHei', color: '#FF6D00', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.gestureStatus = this.add.text(GAME_W / 2, 180, '', {
            fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#795548'
        }).setOrigin(0.5);

        // 颠锅提示（单独显示）
        this.tossingHint = this.add.text(GAME_W / 2, 220, '', {
            fontSize: '24px', fontFamily: 'Microsoft YaHei', color: '#FF6D00', fontStyle: 'bold'
        }).setOrigin(0.5).setVisible(false);
    }

    createCookingArea() {
        // 炉灶/灶台
        const stoveGfx = this.add.graphics();
        stoveGfx.fillStyle(0xECEFF1);
        stoveGfx.fillRoundedRect(GAME_W / 2 - 180, GAME_H - 150, 360, 100, 12);
        stoveGfx.fillStyle(0xCFD8DC);
        stoveGfx.fillRoundedRect(GAME_W / 2 - 170, GAME_H - 145, 340, 90, 10);
        stoveGfx.fillStyle(0x90A4AE);
        stoveGfx.fillCircle(GAME_W / 2, GAME_H - 100, 20);

        // 炒锅
        this.wok = this.add.image(GAME_W / 2, GAME_H - 140, 'wok').setScale(1.6);
        this.wokIngredients = this.add.container(GAME_W / 2, GAME_H - 145);

        // 火焰（初始隐藏）
        this.flameGraphics = this.add.graphics();
        this.flameVisible = false;

        // 锅铲
        this.spatula = this.add.image(GAME_W / 2 + 70, GAME_H - 180, 'spatula').setScale(1.2);

        // 食材架（左侧）
        this.createIngredientShelf();

        // 手部指示
        this.handSprite = this.add.image(GAME_W / 2, GAME_H - 200, 'hand_open').setScale(1.5).setVisible(false);

        // 盘子（完成时出现）
        this.plate = this.add.image(GAME_W / 2 + 200, GAME_H - 250, 'plate').setScale(1.3).setVisible(false);
        this.dishDone = this.add.image(GAME_W / 2 + 200, GAME_H - 255, 'dish_done').setScale(1.1).setVisible(false);
    }

    createIngredientShelf() {
        const shelfX = 80;
        const startY = GAME_H - 320;
        const spacing = 70;

        this.ingredientSprites = [];

        // 油瓶
        this.add.image(shelfX, startY, 'oil_bottle').setScale(1.0);
        this.add.text(shelfX, startY + 40, '油', { fontSize: '13px', fontFamily: 'Microsoft YaHei', color: '#5D4037' }).setOrigin(0.5);
        this.ingredientSprites.push({ x: shelfX, y: startY, id: 'oil', used: false });

        // 大蒜
        this.add.image(shelfX + spacing, startY, 'garlic').setScale(1.0);
        this.add.text(shelfX + spacing, startY + 40, '大蒜', { fontSize: '13px', fontFamily: 'Microsoft YaHei', color: '#5D4037' }).setOrigin(0.5);
        this.ingredientSprites.push({ x: shelfX + spacing, y: startY, id: 'garlic', used: false });

        // 腌制肉
        this.add.image(shelfX + spacing * 2, startY, 'meat_marinated').setScale(0.9);
        this.add.text(shelfX + spacing * 2, startY + 40, '腌肉', { fontSize: '13px', fontFamily: 'Microsoft YaHei', color: '#5D4037' }).setOrigin(0.5);
        this.ingredientSprites.push({ x: shelfX + spacing * 2, y: startY, id: 'meat_cooked', used: false });

        // 切好的青椒
        this.add.image(shelfX + spacing * 3, startY, 'pepper_chopped').setScale(1.0);
        this.add.text(shelfX + spacing * 3, startY + 40, '青椒', { fontSize: '13px', fontFamily: 'Microsoft YaHei', color: '#5D4037' }).setOrigin(0.5);
        this.ingredientSprites.push({ x: shelfX + spacing * 3, y: startY, id: 'pepper_cooked', used: false });

        // 调料
        this.add.image(shelfX + spacing * 4, startY, 'seasoning').setScale(1.0);
        this.add.text(shelfX + spacing * 4, startY + 40, '调料', { fontSize: '13px', fontFamily: 'Microsoft YaHei', color: '#5D4037' }).setOrigin(0.5);
        this.ingredientSprites.push({ x: shelfX + spacing * 4, y: startY, id: 'seasoning', used: false });

        this.add.text(shelfX + spacing * 2, startY - 55, '🧺 食材架', {
            fontSize: '16px', fontFamily: 'Microsoft YaHei', color: '#8D6E63'
        }).setOrigin(0.5);
    }

    updateTaskDisplay() {
        const progress = this.currentTaskIndex / this.tasks.length;
        this.progressBar.clear();
        this.progressBar.fillStyle(0xEF5350);
        this.progressBar.fillRoundedRect(GAME_W / 2 - 200, 120, 400 * progress, 20, 10);
        this.progressText.setText(`进度: ${this.currentTaskIndex}/${this.tasks.length}`);

        this.taskTexts.forEach((item, i) => {
            if (i < this.currentTaskIndex) {
                item.name.setColor('#66BB6A');
                item.gesture.setColor('#81C784');
            } else if (i === this.currentTaskIndex) {
                item.name.setColor('#FF6D00');
                item.name.setFontStyle('bold');
                item.gesture.setColor('#FF6D00');
            } else {
                item.name.setColor('#8D6E63');
                item.gesture.setColor('#BCAAA4');
            }
        });

        if (this.currentTaskIndex < this.tasks.length) {
            const task = this.tasks[this.currentTaskIndex];
            this.gestureHint.setText(`请做「${task.gesture}」手势: ${task.name}`);
            this.gestureStatus.setText(`检测中... (保持${(this.requiredHoldTime/1000).toFixed(1)}秒)`);
        } else {
            this.gestureHint.setText('✅ 炒菜完成！自动装盘中...');
            this.gestureStatus.setText('请用「点击」手势确认上菜');
        }
    }

    update(time, delta) {
        if (this.currentTaskIndex >= this.tasks.length) {
            // 所有任务完成，显示装盘
            this.showPlating();
            const isTap = window.gestureStable === '点击' && window.gestureConfidence > 0.5;
            if (isTap || Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
                this.scene.start('MenuScene');
            }
            return;
        }

        const task = this.tasks[this.currentTaskIndex];
        const gesture = task.gesture;
        const isCorrectGesture = window.gestureStable === gesture && window.gestureConfidence > 0.4;

        // 火焰效果
        this.updateFlame();

        // 自动翻炒动画
        if (this.wokHasOil && (this.wokHasMeat || this.wokHasPepper)) {
            this.autoStir(time);
        }

        // 颠锅提示
        if ((this.wokHasMeat || this.wokHasPepper) && !this.tossingDone) {
            this.tossingPrompt = true;
            this.tossingHint.setVisible(true);
            this.tossingHint.setText('💨 请做「颠锅」手势！');
        }

        // 检查颠锅
        if (this.tossingPrompt && !this.tossingDone) {
            if (window.gestureStable === '颠锅' && window.gestureConfidence > 0.4) {
                this.tossingDone = true;
                this.tossingHint.setText('🔥 颠锅完成！帅！');
                this.tossingHint.setColor('#66BB6A');
                this.doWokTossAnimation();
                this.time.delayedCall(2000, () => {
                    this.tossingHint.setVisible(false);
                });
            }
        }

        this.gestureStatus.setText(
            isCorrectGesture
                ? `✅ 检测到「${gesture}」！保持中... ${((this.gestureHoldTime / this.requiredHoldTime) * 100).toFixed(0)}%`
                : `检测中... 当前: ${window.gestureStable} (需要: ${gesture})`
        );

        // 手部动画
        this.updateHandAnimation(task, isCorrectGesture);

        if (isCorrectGesture) {
            this.gestureHoldTime += delta;
            if (this.gestureHoldTime >= this.requiredHoldTime) {
                this.completeCurrentTask();
            }
        } else {
            this.gestureHoldTime = Math.max(0, this.gestureHoldTime - delta * 2);
        }
    }

    updateFlame() {
        this.flameGraphics.clear();
        if (this.wokHasOil) {
            const cx = GAME_W / 2;
            const cy = GAME_H - 95;
            const t = this.time.now / 100;
            for (let i = 0; i < 5; i++) {
                const h = 20 + Math.sin(t + i * 1.5) * 10 + Math.random() * 5;
                const x = cx - 25 + i * 12;
                this.flameGraphics.fillStyle(0xFF6D00, 0.7);
                this.flameGraphics.fillEllipse(x, cy, 10, h);
                this.flameGraphics.fillStyle(0xFFD54F, 0.5);
                this.flameGraphics.fillEllipse(x, cy - 5, 6, h * 0.6);
            }
        }
    }

    autoStir(time) {
        const t = time / 500;
        this.spatula.x = GAME_W / 2 + 70 + Math.sin(t) * 30;
        this.spatula.y = GAME_H - 180 + Math.cos(t * 1.3) * 15;
        this.spatula.angle = Math.sin(t) * 20;
    }

    doWokTossAnimation() {
        // 锅颠起动画
        this.tweens.add({
            targets: this.wok,
            y: GAME_H - 170,
            duration: 200,
            yoyo: true,
            ease: 'Quad.easeOut',
            repeat: 2
        });

        // 食材飞起
        if (this.wokIngredients.length > 0) {
            this.wokIngredients.each(child => {
                this.tweens.add({
                    targets: child,
                    y: child.y - 30,
                    duration: 200,
                    yoyo: true,
                    ease: 'Quad.easeOut',
                    repeat: 2
                });
            });
        }
    }

    updateHandAnimation(task, isActive) {
        const targetX = GAME_W / 2;
        const targetY = GAME_H - 200;
        this.handSprite.setVisible(true);
        this.handSprite.x = targetX;
        this.handSprite.y = targetY;

        switch (task.gesture) {
            case '倒入': this.handSprite.setTexture('pour_bottle'); break;
            case '抓取': this.handSprite.setTexture('hand_grab'); break;
            default: this.handSprite.setTexture('hand_open');
        }

        if (isActive) {
            this.handSprite.setAlpha(1);
            this.handSprite.setScale(1.5 + Math.sin(this.time.now / 200) * 0.1);
            if (task.gesture === '倒入') {
                this.handSprite.angle = -20 + Math.sin(this.time.now / 300) * 15;
            }
        } else {
            this.handSprite.setAlpha(0.5);
            this.handSprite.setScale(1.3);
            this.handSprite.angle = 0;
        }
    }

    completeCurrentTask() {
        const task = this.tasks[this.currentTaskIndex];

        // 更新锅内容物
        switch (task.id) {
            case 'add_oil': this.wokHasOil = true; break;
            case 'add_garlic': this.wokHasGarlic = true; this.addToWok('garlic'); break;
            case 'add_meat': this.wokHasMeat = true; this.addToWok('meat'); break;
            case 'add_pepper': this.wokHasPepper = true; this.addToWok('pepper'); break;
            case 'add_seasoning': this.wokHasSeasoning = true; break;
        }

        // 标记食材已使用
        const ing = this.ingredientSprites.find(s => s.id === task.target && !s.used);
        if (ing) ing.used = true;

        this.showCompleteEffect();
        this.gestureHoldTime = 0;
        this.currentTaskIndex++;
        this.cameras.main.flash(300, 255, 200, 100);
        this.updateTaskDisplay();
    }

    addToWok(type) {
        const existingCount = this.wokIngredients.length;
        const offsetX = (existingCount - 1) * 25;
        let texKey = '';
        switch (type) {
            case 'garlic': texKey = 'garlic'; break;
            case 'meat': texKey = 'meat_marinated'; break;
            case 'pepper': texKey = 'pepper_chopped'; break;
        }
        const img = this.add.image(offsetX, 0, texKey).setScale(0.6);
        this.wokIngredients.add(img);
    }

    showPlating() {
        this.plate.setVisible(true);
        this.dishDone.setVisible(true);

        // 装盘动画
        this.dishDone.setScale(0);
        this.tweens.add({
            targets: this.dishDone,
            scale: 1.1,
            duration: 800,
            ease: 'Back.easeOut'
        });

        // 完成文字
        const doneText = this.add.text(GAME_W / 2 + 200, GAME_H - 320, '🌶️ 辣椒炒肉完成！', {
            fontSize: '20px', fontFamily: 'Microsoft YaHei', color: '#D84315', fontStyle: 'bold'
        }).setOrigin(0.5);
    }

    showCompleteEffect() {
        const x = GAME_W / 2;
        const y = GAME_H - 220;
        const checkmark = this.add.text(x, y, '✅', { fontSize: '40px' }).setOrigin(0.5);
        this.tweens.add({
            targets: checkmark,
            y: y - 60,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => checkmark.destroy()
        });
    }
}

// ===== 启动游戏 =====
const config = {
    type: Phaser.AUTO,
    width: GAME_W,
    height: GAME_H,
    parent: 'game-container',
    backgroundColor: '#FFF8DC',
    scene: [MenuScene, RecipeScene, PrepScene, CookScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    render: {
        antialias: true,
        pixelArt: false
    }
};

const game = new Phaser.Game(config);

// 启动手势检测
window.addEventListener('load', () => {
    setTimeout(() => startML(), 500);
});
