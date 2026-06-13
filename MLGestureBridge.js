// MLGestureBridge.js - 机器学习模型网页桥接模块（含完整规则特征计算 + 调试输出）

const NUM_FRAMES = 16;
const IMAGE_SIZE = 224;
const CLASSES = ['切菜', '搅拌', '颠锅', '抓取', '倒入', '点击'];

let session = null;
let isModelLoaded = false;
let lastInferTime = 0;

// 滑动窗口缓冲
let bufferLandmarks = [];   // 每帧 Float32Array(63)
let bufferImages = [];      // 每帧 Float32Array(3*224*224)
let bufferRules = [];       // 每帧 Float32Array(36)
// 历史原始 landmarks 用于动态特征（每帧 21x3 数组）
let landmarkHistory = [];

const cropCanvas = document.createElement('canvas');
cropCanvas.width = IMAGE_SIZE;
cropCanvas.height = IMAGE_SIZE;
const cropCtx = cropCanvas.getContext('2d');

// ============================================================
// 调试工具
// ============================================================
const DEBUG = true;
let inferCount = 0;

function debugLog(tag, ...args) {
    if (DEBUG) console.log(`[MLBridge][${tag}]`, ...args);
}

function debugTable(tag, obj) {
    if (DEBUG) {
        console.log(`[MLBridge][${tag}]`);
        console.table(obj);
    }
}

// ============================================================
// 1. 加载 ONNX 模型
// ============================================================
async function initModel() {
    document.getElementById('status').innerText = "⏳ 正在下载 AI 模型参数...";
    try {
        session = await ort.InferenceSession.create('./model.onnx', {
            executionProviders: ['webgl', 'wasm']
        });
        isModelLoaded = true;
        document.getElementById('status').innerText = "✅ 模型加载成功！请在摄像头前做动作。";
        debugLog('Init', '模型加载成功, 输入名:', session.inputNames, '输出名:', session.outputNames);
    } catch (e) {
        document.getElementById('status').innerText = "❌ 模型加载失败: " + e;
        console.error('[MLBridge][Init] 模型加载失败:', e);
    }
}

// ============================================================
// 2. 图像预处理 (复刻 torchvision Normalize)
// ============================================================
function preprocessImage(video, bbox) {
    cropCtx.drawImage(video, bbox.xMin, bbox.yMin, bbox.width, bbox.height, 0, 0, IMAGE_SIZE, IMAGE_SIZE);
    const imgData = cropCtx.getImageData(0, 0, IMAGE_SIZE, IMAGE_SIZE).data;

    const float32Data = new Float32Array(3 * IMAGE_SIZE * IMAGE_SIZE);
    const mean = [0.485, 0.456, 0.406];
    const std = [0.229, 0.224, 0.225];

    for (let i = 0; i < IMAGE_SIZE * IMAGE_SIZE; i++) {
        let r = imgData[i * 4] / 255.0;
        let g = imgData[i * 4 + 1] / 255.0;
        let b = imgData[i * 4 + 2] / 255.0;

        float32Data[i] = (r - mean[0]) / std[0];
        float32Data[IMAGE_SIZE * IMAGE_SIZE + i] = (g - mean[1]) / std[1];
        float32Data[2 * IMAGE_SIZE * IMAGE_SIZE + i] = (b - mean[2]) / std[2];
    }
    return float32Data;
}

// ============================================================
// 3. 规则特征计算 (完整移植 rule_features.py)
// ============================================================

function vec3Sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function vec3Dot(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
function vec3Norm(a) { return Math.sqrt(a[0]*a[0] + a[1]*a[1] + a[2]*a[2]); }
function vec3Div(a, s) { return [a[0]/s, a[1]/s, a[2]/s]; }

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// landmarks: 二维数组 [21][3]
function calculateFingerCurvature(lm) {
    const fingerIndices = [
        [1,2,3,4], [5,6,7,8], [9,10,11,12], [13,14,15,16], [17,18,19,20]
    ];
    const curvatures = [];
    for (const indices of fingerIndices) {
        const mcp = lm[indices[0]];
        const pip = lm[indices[1]];
        const dip = lm[indices[2]];
        const tip = lm[indices[3]];

        const vec1 = vec3Sub(pip, mcp);
        const vec2 = vec3Sub(tip, dip);
        const n1 = vec3Norm(vec1);
        const n2 = vec3Norm(vec2);

        if (n1 < 1e-6 || n2 < 1e-6) { curvatures.push(0.0); continue; }

        let cosAngle = vec3Dot(vec1, vec2) / (n1 * n2);
        cosAngle = clamp(cosAngle, -1, 1);
        const angle = Math.acos(cosAngle);
        curvatures.push(1.0 - (angle / Math.PI));
    }
    return curvatures;
}

function calculateFingertipDistances(lm) {
    const palmIndices = [0, 5, 9, 13, 17];
    const palmCenter = [0,0,0];
    for (const i of palmIndices) { palmCenter[0]+=lm[i][0]; palmCenter[1]+=lm[i][1]; palmCenter[2]+=lm[i][2]; }
    palmCenter[0]/=5; palmCenter[1]/=5; palmCenter[2]/=5;

    const tipIndices = [4, 8, 12, 16, 20];
    const distances = tipIndices.map(i => vec3Norm(vec3Sub(lm[i], palmCenter)));
    const maxDist = Math.max(...distances) || 1.0;
    return distances.map(d => d / maxDist);
}

function calculateFingerExtended(lm) {
    const tips = [4, 8, 12, 16, 20];
    const pips = [3, 6, 10, 14, 18];
    return tips.map((t, i) => lm[t][1] < lm[pips[i]][1] ? 1.0 : 0.0);
}

function calculatePalmOrientation(lm) {
    const direction = vec3Sub(lm[9], lm[0]);
    const norm = vec3Norm(direction);
    if (norm < 1e-6) return [0, 0, 0];
    return vec3Div(direction, norm);
}

function calculateFingerSpreads(lm) {
    const tipIndices = [4, 8, 12, 16, 20];
    const spreads = [];
    for (let i = 0; i < tipIndices.length - 1; i++) {
        spreads.push(vec3Norm(vec3Sub(lm[tipIndices[i]], lm[tipIndices[i+1]])));
    }
    const maxSpread = Math.max(...spreads) || 1.0;
    return spreads.map(s => s / maxSpread);
}

function calculateGrabbingFeatures(lm) {
    const features = [];
    const tipIndices = [4, 8, 12, 16, 20];
    const fingertips = tipIndices.map(i => lm[i]);

    // 指尖聚集程度
    const dists = [];
    for (let i = 0; i < fingertips.length; i++) {
        for (let j = i+1; j < fingertips.length; j++) {
            dists.push(vec3Norm(vec3Sub(fingertips[i], fingertips[j])));
        }
    }
    const avgDist = dists.reduce((a,b)=>a+b, 0) / dists.length;
    features.push(1.0 - Math.min(avgDist * 10, 1.0));

    // 平均弯曲度
    const curvatures = calculateFingerCurvature(lm);
    features.push(curvatures.reduce((a,b)=>a+b, 0) / curvatures.length);

    // 指尖到掌心距离
    const palmIndices = [0, 5, 9, 13, 17];
    const palmCenter = [0,0,0];
    for (const i of palmIndices) { palmCenter[0]+=lm[i][0]; palmCenter[1]+=lm[i][1]; palmCenter[2]+=lm[i][2]; }
    palmCenter[0]/=5; palmCenter[1]/=5; palmCenter[2]/=5;
    const tipDists = tipIndices.map(i => vec3Norm(vec3Sub(lm[i], palmCenter)));
    const avgTipDist = tipDists.reduce((a,b)=>a+b, 0) / tipDists.length;
    features.push(1.0 - Math.min(avgTipDist * 5, 1.0));

    return features;
}

function calculateTapFeatures(lm) {
    const features = [];

    // 食指弯曲度
    const curvatures = calculateFingerCurvature(lm);
    features.push(curvatures[1]);

    // 食指相对其他手指伸展差异
    const extended = calculateFingerExtended(lm);
    const indexExt = extended[1];
    const otherExt = (extended[0] + extended[2] + extended[3] + extended[4]) / 4;
    features.push(Math.abs(indexExt - otherExt));

    // 食指指尖到掌心距离
    const palmIndices = [0, 5, 9, 13, 17];
    const palmCenter = [0,0,0];
    for (const i of palmIndices) { palmCenter[0]+=lm[i][0]; palmCenter[1]+=lm[i][1]; palmCenter[2]+=lm[i][2]; }
    palmCenter[0]/=5; palmCenter[1]/=5; palmCenter[2]/=5;
    const dist = vec3Norm(vec3Sub(lm[8], palmCenter));
    features.push(Math.min(dist * 5, 1.0));

    return features;
}

function calculateDynamicFeatures(lm, history) {
    // history: 数组，每个元素是 [21][3]
    const recentHistory = history.slice(-5);
    if (recentHistory.length < 2) return new Array(8).fill(0);

    try {
        const oldWrist = recentHistory[0][0];
        const newWrist = recentHistory[recentHistory.length - 1][0];

        // 手腕速度 (3维)
        const velocity = [
            (newWrist[0] - oldWrist[0]) / recentHistory.length,
            (newWrist[1] - oldWrist[1]) / recentHistory.length,
            (newWrist[2] - oldWrist[2]) / recentHistory.length,
        ];

        // 加速度 (3维)
        let acceleration = [0, 0, 0];
        if (recentHistory.length >= 3) {
            const velocities = [];
            for (let i = 1; i < recentHistory.length; i++) {
                const v = vec3Sub(recentHistory[i][0], recentHistory[i-1][0]);
                velocities.push(v);
            }
            if (velocities.length >= 2) {
                acceleration = vec3Sub(velocities[velocities.length-1], velocities[velocities.length-2]);
            }
        }

        // 食指指尖速度 (1维)
        const oldIndex = recentHistory[0][8];
        const newIndex = recentHistory[recentHistory.length-1][8];
        const indexVelocity = vec3Norm(vec3Sub(newIndex, oldIndex)) / recentHistory.length;

        // 中指指尖速度 (1维)
        const oldMiddle = recentHistory[0][12];
        const newMiddle = recentHistory[recentHistory.length-1][12];
        const middleVelocity = vec3Norm(vec3Sub(newMiddle, oldMiddle)) / recentHistory.length;

        return [...velocity, ...acceleration, indexVelocity, middleVelocity];
    } catch (e) {
        debugLog('DynamicFeatures', '计算异常:', e);
        return new Array(8).fill(0);
    }
}

function extractRuleFeatures(lm, history) {
    // lm: [21][3] 数组
    if (!lm || lm.length !== 21) {
        debugLog('RuleFeatures', '关键点数量不对:', lm ? lm.length : 'null');
        return new Float32Array(36);
    }

    const features = [];

    // 1. 手指弯曲度 (5维)
    features.push(...calculateFingerCurvature(lm));
    // 2. 指尖到掌心距离 (5维)
    features.push(...calculateFingertipDistances(lm));
    // 3. 手指伸展状态 (5维)
    features.push(...calculateFingerExtended(lm));
    // 4. 手掌朝向 (3维)
    features.push(...calculatePalmOrientation(lm));
    // 5. 手指间距离 (4维)
    features.push(...calculateFingerSpreads(lm));
    // 6. 抓取特征 (3维)
    features.push(...calculateGrabbingFeatures(lm));
    // 7. 点击特征 (3维)
    features.push(...calculateTapFeatures(lm));
    // 8. 动态特征 (8维)
    if (history && history.length >= 2) {
        features.push(...calculateDynamicFeatures(lm, history));
    } else {
        features.push(...new Array(8).fill(0));
    }

    if (features.length !== 36) {
        console.warn('[MLBridge][RuleFeatures] 特征维度错误! 期望36, 实际:', features.length);
    }

    return new Float32Array(features);
}

// ============================================================
// 4. 推理主逻辑
// ============================================================
async function runInference(results) {
    if (!isModelLoaded || !results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return;

    const landmarks = results.multiHandLandmarks[0];

    // 转换为 [21][3] 格式（归一化坐标）
    const lm21x3 = landmarks.map(lm => [lm.x, lm.y, lm.z]);

    // 计算 BBox
    let xMin = 1, yMin = 1, xMax = 0, yMax = 0;
    const flatLandmarks = new Float32Array(63);

    landmarks.forEach((lm, index) => {
        flatLandmarks[index * 3] = lm.x;
        flatLandmarks[index * 3 + 1] = lm.y;
        flatLandmarks[index * 3 + 2] = lm.z;
        xMin = Math.min(xMin, lm.x); yMin = Math.min(yMin, lm.y);
        xMax = Math.max(xMax, lm.x); yMax = Math.max(yMax, lm.y);
    });

    const videoElement = document.getElementById('inputVideo');
    const vw = videoElement.videoWidth;
    const vh = videoElement.videoHeight;

    const bbox = {
        xMin: Math.max(0, xMin * vw - 20),
        yMin: Math.max(0, yMin * vh - 20),
        width: (xMax - xMin) * vw + 40,
        height: (yMax - yMin) * vh + 40
    };

    // A. 图像特征
    const imgData = preprocessImage(videoElement, bbox);

    // B. 规则特征（完整计算）
    landmarkHistory.push(lm21x3);
    if (landmarkHistory.length > 60) landmarkHistory = landmarkHistory.slice(-60);

    const ruleFeatures = extractRuleFeatures(lm21x3, landmarkHistory);

    // 压入缓冲队列
    bufferLandmarks.push(flatLandmarks);
    bufferImages.push(imgData);
    bufferRules.push(ruleFeatures);

    if (bufferLandmarks.length > NUM_FRAMES) {
        bufferLandmarks.shift();
        bufferImages.shift();
        bufferRules.shift();
    }

    // 推理条件：帧数足够 + 间隔 > 300ms
    const now = performance.now();
    if (bufferLandmarks.length === NUM_FRAMES && (now - lastInferTime > 300)) {
        lastInferTime = now;
        inferCount++;

        // 拼接 Tensor
        const lmTensorData = new Float32Array(NUM_FRAMES * 63);
        const imgTensorData = new Float32Array(NUM_FRAMES * 3 * IMAGE_SIZE * IMAGE_SIZE);
        const ruleTensorData = new Float32Array(NUM_FRAMES * 36);

        for (let i = 0; i < NUM_FRAMES; i++) {
            lmTensorData.set(bufferLandmarks[i], i * 63);
            imgTensorData.set(bufferImages[i], i * 3 * IMAGE_SIZE * IMAGE_SIZE);
            ruleTensorData.set(bufferRules[i], i * 36);
        }

        // 调试：打印最后一帧的规则特征
        if (inferCount % 5 === 1) {
            const lastRule = bufferRules[NUM_FRAMES - 1];
            debugLog('RuleFeatures', `第${inferCount}次推理, 最后一帧规则特征:`, {
                '手指弯曲度(5)': Array.from(lastRule.slice(0, 5)).map(v => v.toFixed(3)),
                '指尖距离(5)': Array.from(lastRule.slice(5, 10)).map(v => v.toFixed(3)),
                '伸展状态(5)': Array.from(lastRule.slice(10, 15)).map(v => v.toFixed(3)),
                '手掌朝向(3)': Array.from(lastRule.slice(15, 18)).map(v => v.toFixed(3)),
                '手指间距(4)': Array.from(lastRule.slice(18, 22)).map(v => v.toFixed(3)),
                '抓取特征(3)': Array.from(lastRule.slice(22, 25)).map(v => v.toFixed(3)),
                '点击特征(3)': Array.from(lastRule.slice(25, 28)).map(v => v.toFixed(3)),
                '动态特征(8)': Array.from(lastRule.slice(28, 36)).map(v => v.toFixed(4)),
            });

            // 打印关键点摘要
            const lastLm = bufferLandmarks[NUM_FRAMES - 1];
            debugLog('Landmarks', '手腕:', [lastLm[0].toFixed(3), lastLm[1].toFixed(3), lastLm[2].toFixed(3)],
                '食指尖:', [lastLm[24].toFixed(3), lastLm[25].toFixed(3), lastLm[26].toFixed(3)]);
        }

        // 构造 ONNX Tensor
        const feeds = {
            'lm_input': new ort.Tensor('float32', lmTensorData, [1, NUM_FRAMES, 63]),
            'img_input': new ort.Tensor('float32', imgTensorData, [1, NUM_FRAMES, 3, IMAGE_SIZE, IMAGE_SIZE]),
            'rule_input': new ort.Tensor('float32', ruleTensorData, [1, NUM_FRAMES, 36])
        };

        try {
            const t0 = performance.now();
            const outputData = await session.run(feeds);
            const inferTime = (performance.now() - t0).toFixed(1);
            const logits = outputData.output.data;

            // Softmax
            const maxLogit = Math.max(...logits);
            const expLogits = Array.from(logits).map(v => Math.exp(v - maxLogit));
            const sumExp = expLogits.reduce((a, b) => a + b, 0);
            const probs = expLogits.map(v => v / sumExp);

            // Argmax
            let maxIndex = 0;
            let maxProb = probs[0];
            for (let i = 1; i < probs.length; i++) {
                if (probs[i] > maxProb) { maxProb = probs[i]; maxIndex = i; }
            }

            // 调试输出
            const probStr = probs.map((p, i) => `${CLASSES[i]}:${(p*100).toFixed(1)}%`).join(' | ');
            debugLog('Inference', `#${inferCount} [${inferTime}ms] ${probStr} → ${CLASSES[maxIndex]}(${(maxProb*100).toFixed(1)}%)`);

            // 原始 logits
            if (inferCount % 10 === 1) {
                debugLog('Logits', Array.from(logits).map(v => v.toFixed(3)));
            }

            document.getElementById('status').innerText =
                `当前手势: ${CLASSES[maxIndex]} (${(maxProb*100).toFixed(0)}%) | ${probStr}`;

        } catch (e) {
            console.error('[MLBridge][Inference] 推理失败:', e);
            debugLog('Inference', 'feeds shapes:', {
                lm: feeds['lm_input'].dims,
                img: feeds['img_input'].dims,
                rule: feeds['rule_input'].dims
            });
        }
    }
}

// ============================================================
// 5. 启动 MediaPipe + 模型
// ============================================================
async function startApp() {
    const videoElement = document.getElementById('inputVideo');

    const hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`
    });

    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5
    });

    hands.onResults(runInference);

    try {
        await hands.initialize();
        debugLog('MediaPipe', 'Hands 初始化成功');
    } catch (e) {
        console.error('[MLBridge][MediaPipe] 初始化失败:', e);
        document.getElementById('status').innerText = "❌ 手势引擎初始化失败，请刷新重试";
        return;
    }

    await initModel();

    let processing = false;
    const camera = new Camera(videoElement, {
        onFrame: async () => {
            if (processing) return;
            if (videoElement.videoWidth > 0 && videoElement.videoHeight > 0) {
                processing = true;
                try {
                    await hands.send({image: videoElement});
                } catch (e) {
                    console.warn('[MLBridge][Camera] 帧处理异常:', e);
                }
                processing = false;
            }
        },
        width: 640, height: 480
    });
    camera.start();
    debugLog('Camera', '摄像头已启动 640x480');
}

startApp();
