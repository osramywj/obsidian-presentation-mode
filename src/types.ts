/**
 * 插件设置接口
 */
export interface PresentationSettings {
	/** 光标大小 (px) */
	cursorSize: number;
	/** 光标颜色 */
	cursorColor: string;
	/** 拖尾长度 (点数) */
	trailLength: number;
	/** 拖尾衰减系数 */
	trailDecay: number;
	/** 是否启用聚光灯效果 */
	spotlightEnabled: boolean;
	/** 聚光灯半径 (px) */
	spotlightRadius: number;
	/** 背景暗化程度 (0-1) */
	spotlightDimLevel: number;
	/** 演示模式背景色 */
	backgroundColor: string;
	/** 字体大小缩放 (%) */
	fontScale: number;
}

/**
 * 默认设置
 */
export const DEFAULT_SETTINGS: PresentationSettings = {
	cursorSize: 20,
	cursorColor: '#ff6b6b',
	trailLength: 15,
	trailDecay: 0.85,
	spotlightEnabled: false,
	spotlightRadius: 150,
	spotlightDimLevel: 0.5,
	backgroundColor: '#1a1a2e',
	fontScale: 120,
};

/**
 * 光标位置点
 */
export interface CursorPoint {
	x: number;
	y: number;
	timestamp: number;
}

/**
 * 演示视图类型标识
 */
export const PRESENTATION_VIEW_TYPE = 'presentation-mode-view';
