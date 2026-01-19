import { Plugin, WorkspaceLeaf, MarkdownView, TFile } from 'obsidian';
import { PresentationSettings, DEFAULT_SETTINGS, PRESENTATION_VIEW_TYPE } from './types';
import { PresentationView } from './PresentationView';
import { PresentationSettingTab } from './settings';

export default class PresentationModePlugin extends Plugin {
	settings: PresentationSettings = DEFAULT_SETTINGS;
	private originalFile: TFile | null = null;
	private presentationLeaf: WorkspaceLeaf | null = null;

	async onload() {
		await this.loadSettings();

		// 注册演示模式视图
		this.registerView(
			PRESENTATION_VIEW_TYPE,
			(leaf) => new PresentationView(leaf, this)
		);

		// 添加命令：开始演示模式
		this.addCommand({
			id: 'start-presentation',
			name: '开始演示模式',
			checkCallback: (checking: boolean) => {
				const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (activeView) {
					if (!checking) {
						this.startPresentation();
					}
					return true;
				}
				return false;
			}
		});

		// 添加命令：退出演示模式
		this.addCommand({
			id: 'exit-presentation',
			name: '退出演示模式',
			callback: () => {
				this.exitPresentation();
			}
		});

		// 添加设置面板
		this.addSettingTab(new PresentationSettingTab(this.app, this));

		// 添加功能区按钮
		this.addRibbonIcon('presentation', '演示模式', () => {
			const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
			if (activeView) {
				this.startPresentation();
			}
		});
	}

	onunload() {
		// 关闭所有演示视图
		this.app.workspace.detachLeavesOfType(PRESENTATION_VIEW_TYPE);
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	/**
	 * 开始演示模式
	 */
	async startPresentation() {
		const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!activeView || !activeView.file) {
			return;
		}

		// 记录原始文件，以便退出时恢复
		this.originalFile = activeView.file;

		// 获取当前笔记内容
		const content = await this.app.vault.read(activeView.file);
		const filePath = activeView.file.path;

		// 使用当前叶子，不创建新标签页
		const leaf = activeView.leaf;
		this.presentationLeaf = leaf;
		
		await leaf.setViewState({
			type: PRESENTATION_VIEW_TYPE,
			active: true,
			state: {
				content,
				filePath,
			}
		});

		// 激活演示视图
		this.app.workspace.revealLeaf(leaf);
	}

	/**
	 * 退出演示模式
	 */
	async exitPresentation() {
		// 如果还在全屏状态，先退出全屏（由命令面板调用时可能需要）
		if (document.fullscreenElement) {
			// 退出全屏会触发 fullscreenchange 事件，该事件会再次调用此方法
			// 所以这里直接返回，让 fullscreenchange 事件处理后续逻辑
			await document.exitFullscreen();
			return;
		}

		// 恢复原始文档
		if (this.presentationLeaf && this.originalFile) {
			const fileToOpen = this.originalFile;
			const leafToUse = this.presentationLeaf;
			
			// 清空状态（防止重复调用）
			this.presentationLeaf = null;
			this.originalFile = null;
			
			await leafToUse.openFile(fileToOpen);
		} else {
			// 如果无法恢复，则关闭演示视图
			this.app.workspace.detachLeavesOfType(PRESENTATION_VIEW_TYPE);
		}
	}

	/**
	 * 获取演示视图叶子
	 */
	getPresentationLeaf(): WorkspaceLeaf | null {
		const leaves = this.app.workspace.getLeavesOfType(PRESENTATION_VIEW_TYPE);
		return leaves.length > 0 ? leaves[0] : null;
	}
}
