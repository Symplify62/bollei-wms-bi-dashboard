# 博磊 WMS BI 驾驶舱

基于博磊 WMS BI 模拟数据库构建的 React 前端驾驶舱，展示采购、销售、库存周转、客户地区、业务员、项目毛利与商品排行等指标。

## 数据来源

- `public/data/*.csv`：前端运行时读取的 BI 视图和原始明细 CSV。
- `source-data/database_README.txt`：数据库生成说明与核心口径。
- `source-data/database_schema_and_data.sql`：SQLite schema 和数据导出脚本。
- `source-data/database.sqlite`：可供 DB Browser、DBeaver、PowerBI 等工具连接的 SQLite 数据库。

## 本地运行

```bash
npm install
npm run dev
```

默认地址为 `http://127.0.0.1:5173/`。

## 验证

```bash
npm test
npm run build
```

当前实现包含 CSV 数据归一化、README 元数据解析、图表展示、筛选器、商品搜索和数据库结构校验面板。
