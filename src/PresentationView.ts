import { ItemView, WorkspaceLeaf, MarkdownRenderer, Component } from 'obsidian';
import { PRESENTATION_VIEW_TYPE } from './types';
import { CursorEffect } from './CursorEffect';
import PresentationModePlugin from './main';

export class PresentationView extends ItemView {
	plugin: PresentationModePlugin;
	content: string = '';
	filePath: string = '';
	cursorEffect: CursorEffect | null = null;
	presentationContentEl: HTMLElement | null = null;
	renderComponent: Component;

	constructor(leaf: WorkspaceLeaf, plugin: PresentationModePlugin) {
		super(leaf);
		this.plugin = plugin;
		this.renderComponent = new Component();
	}

	getViewType(): string {
		return PRESENTATION_VIEW_TYPE;
	}

	getDisplayText(): string {
		return '演示模式';
	}

	getIcon(): string {
		return 'presentation';
	}

	async onOpen() {
		const container = this.containerEl.children[1] as HTMLElement;
		container.empty();
		container.addClass('presentation-mode-container');

		// 创建演示容器
		const presentationWrapper = container.createDiv({ cls: 'presentation-wrapper' });
		
		// 创建内容容器
		this.presentationContentEl = presentationWrapper.createDiv({ cls: 'presentation-content' });
		
		// 应用设置
		this.applySettings();

		// 渲染内容
		if (this.content) {
			await this.renderContent();
		}

		// 初始化光标特效
		this.cursorEffect = new CursorEffect(presentationWrapper, this.plugin.settings);

		// 监听全屏状态变化 - 当退出全屏时自动恢复原文档
		this.registerDomEvent(document, 'fullscreenchange', this.handleFullscreenChange.bind(this));

		// 自动进入全屏
		this.enterFullscreen();
	}

	async onClose() {
		// 清理光标特效
		if (this.cursorEffect) {
			this.cursorEffect.destroy();
			this.cursorEffect = null;
		}

		// 退出全屏
		if (document.fullscreenElement) {
			await document.exitFullscreen();
		}

		// 卸载渲染组件
		this.renderComponent.unload();
	}

	/**
	 * 设置视图状态
	 */
	async setState(state: { content?: string; filePath?: string }, result: { history: boolean }): Promise<void> {
		if (state.content) {
			this.content = state.content;
		}
		if (state.filePath) {
			this.filePath = state.filePath;
		}

		if (this.presentationContentEl && this.content) {
			await this.renderContent();
		}

		await super.setState(state, result);
	}

	/**
	 * 获取视图状态
	 */
	getState(): { content: string; filePath: string } {
		return {
			content: this.content,
			filePath: this.filePath,
		};
	}

	/**
	 * 渲染 Markdown 内容
	 */
	private async renderContent() {
		if (!this.presentationContentEl) return;

		this.presentationContentEl.empty();

		// 使用 Obsidian 的 Markdown 渲染器
		await MarkdownRenderer.render(
			this.app,
			this.content,
			this.presentationContentEl,
			this.filePath,
			this.renderComponent
		);
	}

	/**
	 * 应用设置到视图
	 */
	private applySettings() {
		const container = this.containerEl.children[1] as HTMLElement;
		const settings = this.plugin.settings;

		// 设置背景色
		container.style.setProperty('--presentation-bg', settings.backgroundColor);
		
		// 设置字体缩放
		container.style.setProperty('--presentation-font-scale', `${settings.fontScale}%`);
	}

	/**
	 * 进入全屏模式
	 */
	private async enterFullscreen() {
		try {
			const container = this.containerEl.children[1] as HTMLElement;
			await container.requestFullscreen();
		} catch (e) {
			console.error('无法进入全屏模式:', e);
		}
	}

	/**
	 * 处理全屏状态变化
	 * 当用户按 ESC 退出全屏时，自动恢复原文档
	 */
	private handleFullscreenChange() {
		// 如果退出了全屏状态，自动恢复原文档
		if (!document.fullscreenElement) {
			this.plugin.exitPresentation();
		}
	}

	/**
	 * 更新光标特效设置
	 */
	updateCursorSettings() {
		if (this.cursorEffect) {
			this.cursorEffect.updateSettings(this.plugin.settings);
		}
	}
}
