import { PresentationSettings, CursorPoint } from './types';

/**
 * 光标特效管理类
 * 实现光标拖尾和聚光灯效果
 */
export class CursorEffect {
    private container: HTMLElement;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private settings: PresentationSettings;
    private trailPoints: CursorPoint[] = [];
    private animationId: number | null = null;
    private currentX: number = 0;
    private currentY: number = 0;
    private isActive: boolean = true;
    private lastMoveTime: number = 0;
    private readonly TRAIL_FADE_DELAY: number = 100; // 停止移动后多久开始消失 (ms)

    constructor(container: HTMLElement, settings: PresentationSettings) {
        this.container = container;
        this.settings = settings;

        // 创建 Canvas 元素
        this.canvas = document.createElement('canvas');
        this.canvas.classList.add('cursor-effect-canvas');
        this.container.appendChild(this.canvas);

        // 获取绑定上下文
        const ctx = this.canvas.getContext('2d');
        if (!ctx) {
            throw new Error('无法创建 Canvas 2D 上下文');
        }
        this.ctx = ctx;

        // 初始化
        this.resize();
        this.bindEvents();
        this.startAnimation();
    }

    /**
     * 绑定事件监听
     */
    private bindEvents() {
        // 监听鼠标移动
        this.container.addEventListener('mousemove', this.handleMouseMove.bind(this));

        // 监听窗口大小变化
        window.addEventListener('resize', this.resize.bind(this));

        // 监听全屏变化
        document.addEventListener('fullscreenchange', this.resize.bind(this));
    }

    /**
     * 处理鼠标移动
     */
    private handleMouseMove(event: MouseEvent) {
        const rect = this.container.getBoundingClientRect();
        this.currentX = event.clientX - rect.left;
        this.currentY = event.clientY - rect.top;
        this.lastMoveTime = Date.now();

        // 添加新的轨迹点
        this.trailPoints.push({
            x: this.currentX,
            y: this.currentY,
            timestamp: Date.now(),
        });

        // 限制轨迹点数量
        while (this.trailPoints.length > this.settings.trailLength) {
            this.trailPoints.shift();
        }
    }

    /**
     * 调整 Canvas 大小
     */
    private resize() {
        const rect = this.container.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;

        this.ctx.scale(dpr, dpr);
    }

    /**
     * 开始动画循环
     */
    private startAnimation() {
        const animate = () => {
            if (!this.isActive) return;

            this.draw();
            this.animationId = requestAnimationFrame(animate);
        };

        animate();
    }

    /**
     * 绘制帧
     */
    private draw() {
        const { width, height } = this.canvas;
        const dpr = window.devicePixelRatio || 1;
        const actualWidth = width / dpr;
        const actualHeight = height / dpr;

        // 清空画布
        this.ctx.clearRect(0, 0, actualWidth, actualHeight);

        // 如果鼠标停止移动，逐渐移除拖尾点
        const now = Date.now();
        if (now - this.lastMoveTime > this.TRAIL_FADE_DELAY && this.trailPoints.length > 0) {
            // 每帧移除一个点，实现渐隐效果
            this.trailPoints.shift();
        }

        // 绘制聚光灯效果（如果启用）
        if (this.settings.spotlightEnabled && this.trailPoints.length > 0) {
            this.drawSpotlight(actualWidth, actualHeight);
        }

        // 绘制拖尾
        this.drawTrail();

        // 绘制主光标
        this.drawCursor();
    }

    /**
     * 绘制聚光灯效果
     */
    private drawSpotlight(width: number, height: number) {
        const { spotlightRadius, spotlightDimLevel } = this.settings;

        // 创建径向渐变
        const gradient = this.ctx.createRadialGradient(
            this.currentX, this.currentY, 0,
            this.currentX, this.currentY, spotlightRadius
        );

        gradient.addColorStop(0, `rgba(0, 0, 0, 0)`);
        gradient.addColorStop(0.7, `rgba(0, 0, 0, 0)`);
        gradient.addColorStop(1, `rgba(0, 0, 0, ${spotlightDimLevel})`);

        // 绘制暗化遮罩
        this.ctx.fillStyle = `rgba(0, 0, 0, ${spotlightDimLevel})`;
        this.ctx.fillRect(0, 0, width, height);

        // 使用混合模式创建聚光灯
        this.ctx.globalCompositeOperation = 'destination-out';

        const innerGradient = this.ctx.createRadialGradient(
            this.currentX, this.currentY, 0,
            this.currentX, this.currentY, spotlightRadius
        );
        innerGradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
        innerGradient.addColorStop(0.8, 'rgba(0, 0, 0, 0.8)');
        innerGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        this.ctx.fillStyle = innerGradient;
        this.ctx.beginPath();
        this.ctx.arc(this.currentX, this.currentY, spotlightRadius, 0, Math.PI * 2);
        this.ctx.fill();

        // 恢复混合模式
        this.ctx.globalCompositeOperation = 'source-over';
    }

    /**
     * 绘制拖尾效果
     */
    private drawTrail() {
        const { cursorColor, cursorSize, trailDecay } = this.settings;
        const points = this.trailPoints;

        if (points.length < 2) return;

        // 解析颜色
        const color = this.hexToRgb(cursorColor);
        if (!color) return;

        // 绘制每个拖尾点
        for (let i = 0; i < points.length - 1; i++) {
            const point = points[i];
            const progress = i / points.length;
            const alpha = Math.pow(trailDecay, points.length - i - 1);
            const size = cursorSize * 0.5 * progress;

            this.ctx.beginPath();
            this.ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 0.8})`;
            this.ctx.fill();
        }

        // 绘制连接线（更平滑的拖尾效果）
        if (points.length > 2) {
            this.ctx.beginPath();
            this.ctx.moveTo(points[0].x, points[0].y);

            for (let i = 1; i < points.length - 1; i++) {
                const xc = (points[i].x + points[i + 1].x) / 2;
                const yc = (points[i].y + points[i + 1].y) / 2;
                this.ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
            }

            // 创建渐变线条
            const gradient = this.ctx.createLinearGradient(
                points[0].x, points[0].y,
                points[points.length - 1].x, points[points.length - 1].y
            );
            gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.1)`);
            gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0.6)`);

            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = cursorSize * 0.3;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            this.ctx.stroke();
        }
    }

    /**
     * 绘制主光标
     */
    private drawCursor() {
        if (this.trailPoints.length === 0) return;

        const { cursorColor, cursorSize } = this.settings;
        const color = this.hexToRgb(cursorColor);
        if (!color) return;

        // 绘制外圈光晕
        const gradient = this.ctx.createRadialGradient(
            this.currentX, this.currentY, 0,
            this.currentX, this.currentY, cursorSize
        );
        gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.8)`);
        gradient.addColorStop(0.5, `rgba(${color.r}, ${color.g}, ${color.b}, 0.3)`);
        gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);

        this.ctx.beginPath();
        this.ctx.arc(this.currentX, this.currentY, cursorSize, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        // 绘制内圈实心
        this.ctx.beginPath();
        this.ctx.arc(this.currentX, this.currentY, cursorSize * 0.4, 0, Math.PI * 2);
        this.ctx.fillStyle = cursorColor;
        this.ctx.fill();
    }

    /**
     * 十六进制颜色转 RGB
     */
    private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
        } : null;
    }

    /**
     * 更新设置
     */
    updateSettings(settings: PresentationSettings) {
        this.settings = settings;
    }

    /**
     * 销毁
     */
    destroy() {
        this.isActive = false;

        if (this.animationId !== null) {
            cancelAnimationFrame(this.animationId);
        }

        // 移除事件监听
        window.removeEventListener('resize', this.resize.bind(this));

        // 移除 Canvas
        if (this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}
