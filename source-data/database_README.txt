博磊WMS BI模拟数据库说明
生成日期：2026-05-18

核心口径：
1. 商品数量：305个产品。
2. SKU规则：每个产品随机配置3-10种颜色，每个颜色随机配置XXS、XS、S、M、L、XL、XXL、XXXL中的部分尺码。
3. 当前库存总件数：8,000,000 件。
4. 商品采购单价：每个商品只有一个价格，按2-10元随机生成；同一商品下所有SKU共用该价格。
5. 当前库存总金额：RMB 32,166,142.40，按3000-3500万元目标控制。
6. 商品库龄：每个商品只有一个库龄，随机分布于0-600天；同一商品下所有SKU共用该库龄。
7. 箱规：按内衣出口常见纸箱尺寸模拟，不同商品有不同箱规，同一商品下所有SKU共用同一箱规。
8. 库位与实际库存操作：暂不模拟真实库位和操作流水，wms_inventory_balances仅保留库存余额与批次关联。
9. 为支持BI驾驶舱，额外模拟了客户、地区、业务员、出库销售、项目利润、资金成本、仓储成本、净利润等数据。

主要数据表：
- wms_products：产品主数据，305行。
- wms_skus：SKU明细，10,929行。
- wms_batches：入库批次，一SKU一批次。
- wms_inventory_balances：当前库存余额。
- wms_customers_sim：模拟客户主数据。
- wms_outbound_items：模拟历史销售出库明细。
- wms_sales_projects：模拟销售项目利润。

BI视图：
- v_bi_inventory_age_bucket：库存库龄分布。
- v_bi_inventory_by_product：产品维度库存。
- v_bi_purchase_monthly：采购入库月度趋势。
- v_bi_sales_monthly：销售月度趋势。
- v_bi_sales_by_region：客户地区销售分析。
- v_bi_salesperson_performance：业务员业绩。
- v_bi_product_profit_ranking：产品利润率、周转时间、资金成本排行。

文件：
- 博磊WMS_BI模拟数据库.sqlite：SQLite数据库，可直接用DB Browser、DBeaver、PowerBI连接。
- 博磊WMS_BI模拟数据库_schema_and_data.sql：SQL导出脚本。
- 博磊WMS_BI模拟数据库_CSV.zip：所有核心表和BI视图的CSV文件。
