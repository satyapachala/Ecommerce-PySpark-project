from pyspark.sql import SparkSession
from pyspark.sql.functions import col, sum, count, date_format, when, rank
from pyspark.sql.window import Window
import os

os.environ["HADOOP_HOME"] = r"C:\hadoop"
os.environ["HADOOP_HOME_DIR"] = r"C:\hadoop"

spark = (
    SparkSession.builder
    .appName("Ecommerce ETL Pipeline")
    .master("local[*]")
    .config(
    "spark.driver.extraJavaOptions",
    "-Dhadoop.home.dir=C:/hadoop -Dorg.apache.hadoop.io.nativeio.NativeIO$Windows.useFallback=true"
)
.config(
    "spark.executor.extraJavaOptions",
    "-Dhadoop.home.dir=C:/hadoop -Dorg.apache.hadoop.io.nativeio.NativeIO$Windows.useFallback=true"
)
    .getOrCreate()
)
print("spark session started")

customers_df = (
    spark.read
    .option("header", True)
    .option("inferschema", True)
    .csv("data/raw/customers.csv")
)

products_df = (
    spark.read
    .option("header", True)
    .option("inferschema", True)
    .csv("data/raw/products.csv")
)

orders_df = (
    spark.read
    .option("header", True)
    .option("inferschema", True)
    .csv("data/raw/orders.csv")
)


orders_customers_df = orders_df.join(
    customers_df,
    orders_df.customer_id == customers_df.customer_id,
    "inner"
)


orders_customers_products_df = orders_customers_df.join(
    products_df,
    orders_customers_df.product_id == products_df.product_id,
    "inner"
)


print("Orders + Customers + Products:")

orders_customers_products_df.show()


print("orders + customers:")

orders_customers_df.show()


sales_df = orders_customers_products_df.select(
    orders_df.order_id,
    orders_df.customer_id,
    customers_df.customer_name,
    customers_df.city,
    customers_df.state,
    orders_df.product_id,
    products_df.product_name,
    products_df.category,
    products_df.price,
    orders_df.quantity,
    orders_df.order_date
)

print("Final Sales Data:")

sales_df.show()

print("Final Sales Schema:")

sales_df.printSchema()

print("Final Sales Record Count:")

print(sales_df.count())

sales_df = sales_df.withColumn(
    "revenue",
    col("price") * col("quantity")
)

print("Sales Data with Revenue:")

sales_df.show()


total_revenue = sales_df.select(
    sum("revenue").alias("total_revenue")
)

print("Total Revenue:")

total_revenue.show()

category_sales = (
    sales_df
    .groupBy("category")
    .agg(
        sum("revenue").alias("total_revenue")
    )
)

print("Sales by Category:")

category_sales.show()

category_sales = category_sales.orderBy(
    col("total_revenue").desc()
)

print("Sales by Category - Highest to Lowest:")

category_sales.show()
customer_sales = (
    sales_df
    .groupBy(
        "customer_id",
        "customer_name"
    )
    .agg(
        sum("revenue").alias("total_revenue")
    )
)

customer_sales = customer_sales.orderBy(
    col("total_revenue").desc()
)

print("Top Customers by Revenue:")

customer_sales.show()

sales_df = sales_df.withColumn(
    "year_month",
    date_format(col("order_date"), "yyyy-MM")
)

monthly_sales = (
    sales_df
    .groupBy("year_month")
    .agg(
        sum("revenue").alias("total_revenue")
    )
)

monthly_sales = monthly_sales.orderBy(
    "year_month"
)

print("Monthly Sales:")

monthly_sales.show()

product_sales = (
    sales_df
    .groupBy(
        "product_id",
        "product_name"
    )
    .agg(
        sum("quantity").alias("total_units_sold"),
        sum("revenue").alias("total_revenue")
    )
)

product_sales = product_sales.orderBy(
    col("total_units_sold").desc()
)

print("Top-Selling Products:")

product_sales.show()

customer_purchase = (
    sales_df
    .groupBy(
        "customer_id",
        "customer_name"
    )
    .agg(
        count("order_id").alias("number_of_orders"),
        sum("quantity").alias("total_units_purchased"),
        sum("revenue").alias("total_revenue")
    )
)

customer_purchase = customer_purchase.orderBy(
    col("total_revenue").desc()
)

print("Customer Purchase Analysis:")

customer_purchase.show()

city_sales = (
    sales_df
    .groupBy("city")
    .agg(
        sum("revenue").alias("total_revenue"),
        sum("quantity").alias("total_units_sold"),
        count("order_id").alias("number_of_orders")
    )
)

city_sales = city_sales.orderBy(
    col("total_revenue").desc()
)

print("Sales by City:")

city_sales.show()

state_sales = (
    sales_df
    .groupBy("state")
    .agg(
        sum("revenue").alias("total_revenue"),
        sum("quantity").alias("total_units_sold"),
        count("order_id").alias("number_of_orders")
    )
)

state_sales = state_sales.orderBy(
    col("total_revenue").desc()
)

print("Sales by State:")

state_sales.show()

sales_df = sales_df.withColumn(
    "revenue_category",
    when(col("revenue") >= 50000, "High Value")
    .when(col("revenue") >= 20000, "Medium Value")
    .otherwise("Low Value")
)

print("Sales with Revenue Category:")

sales_df.select(
    "order_id",
    "product_name",
    "revenue",
    "revenue_category"
).show()


customer_window = Window.orderBy(
    col("total_revenue").desc()
)

customer_ranked = customer_purchase.withColumn(
    "customer_rank",
    rank().over(customer_window)
)

print("Customer Revenue Ranking:")

customer_ranked.show()

print("===== FINAL DATA QUALITY CHECK =====")

print("NULL Values:")

sales_df.select(
    [
        sum(
            col(column).isNull().cast("int")
        ).alias(column)
        for column in sales_df.columns
    ]
).show()

print("Total Sales Records:")

print(sales_df.count())

print("Distinct Order IDs:")

print(
    sales_df.select("order_id").distinct().count()
)

print("Invalid Quantities:")

sales_df.filter(
    col("quantity") <= 0
).show()


print("Invalid Prices:")

sales_df.filter(
    col("price") <= 0
).show()


print("Invalid Revenue:")

sales_df.filter(
    col("revenue") < 0
).show()


print("Final Valid Record Count:")

print(
    sales_df.count()
)
sales_df.write \
    .mode("overwrite") \
    .parquet("output/processed/sales")

print("Sales data saved successfully as Parquet.")
category_sales.write \
    .mode("overwrite") \
    .parquet("output/analytics/category_sales")

customer_purchase.write \
    .mode("overwrite") \
    .parquet("output/analytics/customer_sales")

monthly_sales.write \
    .mode("overwrite") \
    .parquet("output/analytics/monthly_sales")

product_sales.write \
    .mode("overwrite") \
    .parquet("output/analytics/product_sales")

city_sales.write \
    .mode("overwrite") \
    .parquet("output/analytics/city_sales")

state_sales.write \
    .mode("overwrite") \
    .parquet("output/analytics/state_sales")

print("All analytics reports saved successfully.")

spark.stop()