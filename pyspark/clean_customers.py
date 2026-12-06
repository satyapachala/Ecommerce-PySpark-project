from pyspark.sql import SparkSession
from pyspark.sql.functions import col,trim

spark = (
    SparkSession.builder
    .appName("cleancustomers")
    .master("local[*]")
    .getOrCreate()
)

print("Spark session initiated")

customers_df = (
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/customers.csv")
)
print("clean customers Data:")
customers_df.show()

customers_cleaned = customers_df.dropDuplicates(
    ["customer_id"]
)

customers_cleaned = customers_cleaned.dropna(
    subset=["customer_id"]
)

customers_cleaned = customers_cleaned.withColumn(
    "customer_name",
    trim(col("customer_name"))
)

print("Cleaned Customer Data:")

customers_cleaned.show()

print("Original Count:")
print(customers_df.count())

print("Cleaned Count:")
print(customers_cleaned.count())

spark.stop()