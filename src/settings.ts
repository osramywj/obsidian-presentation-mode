import { App, PluginSettingTab, Setting } from 'obsidian';
import PresentationModePlugin from './main';

export class PresentationSettingTab extends PluginSettingTab {
	plugin: PresentationModePlugin;

	constructor(app: App, plugin: PresentationModePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: '演示模式设置' });

		// 光标设置部分
		containerEl.createEl('h3', { text: '光标设置' });

		new Setting(containerEl)
			.setName('光标大小')
			.setDesc('设置演示模式下光标的大小 (像素)')
			.addSlider(slider => slider
				.setLimits(10, 50, 2)
				.setValue(this.plugin.settings.cursorSize)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.cursorSize = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('光标颜色')
			.setDesc('设置光标的颜色')
			.addColorPicker(color => color
				.setValue(this.plugin.settings.cursorColor)
				.onChange(async (value) => {
					this.plugin.settings.cursorColor = value;
					await this.plugin.saveSettings();
				}));

		// 拖尾效果设置
		containerEl.createEl('h3', { text: '拖尾效果' });

		new Setting(containerEl)
			.setName('拖尾长度')
			.setDesc('光标拖尾的点数 (数量越多，拖尾越长)')
			.addSlider(slider => slider
				.setLimits(5, 30, 1)
				.setValue(this.plugin.settings.trailLength)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.trailLength = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('拖尾衰减')
			.setDesc('拖尾透明度的衰减系数 (值越小，拖尾越快消失)')
			.addSlider(slider => slider
				.setLimits(0.5, 0.95, 0.05)
				.setValue(this.plugin.settings.trailDecay)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.trailDecay = value;
					await this.plugin.saveSettings();
				}));

		// 聚光灯效果设置
		containerEl.createEl('h3', { text: '聚光灯效果' });

		new Setting(containerEl)
			.setName('启用聚光灯')
			.setDesc('开启后，光标周围以外的区域会被暗化')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.spotlightEnabled)
				.onChange(async (value) => {
					this.plugin.settings.spotlightEnabled = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('聚光灯半径')
			.setDesc('聚光灯的照亮范围 (像素)')
			.addSlider(slider => slider
				.setLimits(50, 300, 10)
				.setValue(this.plugin.settings.spotlightRadius)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.spotlightRadius = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('背景暗化程度')
			.setDesc('聚光灯外围的暗化程度 (0-1，1为完全黑暗)')
			.addSlider(slider => slider
				.setLimits(0.1, 0.9, 0.1)
				.setValue(this.plugin.settings.spotlightDimLevel)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.spotlightDimLevel = value;
					await this.plugin.saveSettings();
				}));

		// 显示设置
		containerEl.createEl('h3', { text: '显示设置' });

		new Setting(containerEl)
			.setName('背景颜色')
			.setDesc('演示模式的背景颜色')
			.addColorPicker(color => color
				.setValue(this.plugin.settings.backgroundColor)
				.onChange(async (value) => {
					this.plugin.settings.backgroundColor = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('字体缩放')
			.setDesc('演示模式下的字体大小缩放百分比')
			.addSlider(slider => slider
				.setLimits(80, 200, 10)
				.setValue(this.plugin.settings.fontScale)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.fontScale = value;
					await this.plugin.saveSettings();
				}));
	}
}
