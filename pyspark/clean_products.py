from pyspark.sql import SparkSession
from pyspark.sql.functions import col,trim


spark = (
    SparkSession.builder
    .appName("cleanproducts")
    .master("local[*]")
    .getOrCreate()
)
print("spark session started")

products_df = (
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/products.csv")
)

print("original products Data:")
products_df.show()

products_cleaned = products_df.dropDuplicates(
    ["product_id"]
)

products_cleaned = products_cleaned.dropna(
    subset=["product_id"]
)

products_cleaned = products_cleaned.dropna(
    subset=["product_name"]
)

products_cleaned = products_cleaned.withColumn(
    "product_name",
    trim(col("product_name"))
)

products_cleaned = products_cleaned.filter(
    col("price") > 0
)

print("products clean Data:")
products_cleaned.show()

print("Original Product Count:")
print(products_df.count())

print("Cleaned Product Count:")
print(products_cleaned.count())

spark.stop()
