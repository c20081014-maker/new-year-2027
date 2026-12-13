# beginning (v1.3.0)

交互式像素网格派对与桌面端/移动端应用工程包。

## 目录结构
- `index.html`：单文件网页版入口（可直接用于 GitHub Pages 或浏览器打开）
- `.github/workflows/build-apps.yml`：GitHub Actions 自动构建 Windows EXE 与 Android APK
- `desktop-win/`：Electron Windows 桌面端工程
- `mobile-android/`：Capacitor Android 移动端工程

## 使用方法
将本压缩包**解压后的所有文件（包含 `.github/` 隐藏目录）**直接上传/推送至 GitHub 仓库根目录，即可自动触发 Actions 构建 Windows 安装包与 Android APK。
