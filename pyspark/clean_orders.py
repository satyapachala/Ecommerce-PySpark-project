from pyspark.sql import SparkSession
from pyspark.sql.functions import col, to_date


spark = (
    SparkSession.builder 
    .appName("createorders")
    .master("local[*]")
    .getOrCreate()
)
print("spark sesssion started")
orders_df = (
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/orders.csv")
)
print("original order Data:")
orders_df.show()
orders_cleaned = orders_df.dropDuplicates(
    ["order_id"]
)
orders_cleaned = orders_cleaned.dropna(
    subset=["customer_id"]
)
orders_cleaned = orders_cleaned.dropna(
    subset=["product_id"]
)
orders_cleaned = orders_cleaned.filter(
    col("quantity") > 0
)
orders_cleaned = orders_cleaned.withColumn(
    "order_date",
    to_date(col("order_date"), "yyyy-MM-dd")
)
orders_cleaned = orders_cleaned.filter(
    col("order_date").isNotNull()
)
print("Cleaned Order Data:")
orders_cleaned.show()
print("Cleaned Order Schema:")
orders_cleaned.printSchema()
print("Original Order Count:")
print(orders_df.count())
print("Cleaned Order Count:")
print(orders_cleaned.count())

spark.stop()

