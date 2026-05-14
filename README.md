# 电话卡销售统计系统

当前仓库包含两套运行方式：
- 在线版：`index.html` + Netlify Functions + Netlify Blobs，多端共享同一份云端数据。
- 本地版：`app.py` + SQLite，本机运行，适合离线或历史兼容。

## 功能
- 公司管理：增删改查，进入公司查看类型统计。
- 类型管理：按公司维护类型信息（名称、联系人、联系电话）。
- 手机卡管理：按类型维护多张手机卡，支持增删改查。
- 手机卡字段：手机号、制卡日期。
- 提醒模块：手机卡制卡日期满 9 个月后显示“手机卡即将过期，请及时处理”。

## 在线版（Netlify）
1. 安装依赖：

```bash
npm install
```

2. 本地联调：

```bash
netlify dev
```

3. 浏览器访问：

```text
http://localhost:8888
```

在线版数据通过 Netlify Blobs 持久化保存。

### 部署到 Netlify
1. 将当前项目作为 Netlify 项目部署，不要只上传单个静态 `index.html`。
2. 确认站点包含以下文件并一起部署：
   - `index.html`
   - `netlify.toml`
   - `package.json`
   - `netlify/functions/state.js`
3. 在 Netlify 站点后台添加环境变量，作用域至少包含 `Functions`：
   - `NETLIFY_BLOBS_SITE_ID`：填写站点 `Project ID`
   - `NETLIFY_BLOBS_TOKEN`：填写同账号生成的 Personal Access Token
4. 保存环境变量后，手动重新触发一次生产部署。
5. 部署完成后验证：
   - 打开 `/.netlify/functions/state` 返回 `200`
   - 首页不再提示“加载云端数据失败”
   - 新增数据后刷新页面仍可看到已保存数据

如果未配置上述环境变量，线上函数可能报错 `MissingBlobsEnvironmentError`，导致页面无法加载或保存云端数据。

## 本地版（Flask）
1. 安装依赖：

```bash
pip install flask
```

2. 启动系统：

```bash
python app.py
```

3. 浏览器访问：

```text
http://127.0.0.1:5000
```

本地版数据库文件位于当前目录：`data.db`
