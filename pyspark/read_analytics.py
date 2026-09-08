import os

# Hadoop configuration
os.environ["HADOOP_HOME"] = r"C:\hadoop"
os.environ["hadoop.home.dir"] = r"C:\hadoop"
os.environ["PATH"] = r"C:\hadoop\bin;" + os.environ["PATH"]

from pyspark.sql import SparkSession

spark = (
    SparkSession.builder
    .appName("Read Analytics Reports")
    .master("local[*]")
    .getOrCreate()
)

print("Spark session started")

print("\n===== CATEGORY SALES =====")
category_df = spark.read.parquet("output/analytics/category_sales")
category_df.show()

print("\n===== CUSTOMER SALES =====")
customer_df = spark.read.parquet("output/analytics/customer_sales")
customer_df.show()

print("\n===== MONTHLY SALES =====")
monthly_df = spark.read.parquet("output/analytics/monthly_sales")
monthly_df.show()

print("\n===== PRODUCT SALES =====")
product_df = spark.read.parquet("output/analytics/product_sales")
product_df.show()

print("\n===== CITY SALES =====")
city_df = spark.read.parquet("output/analytics/city_sales")
city_df.show()

print("\n===== STATE SALES =====")
state_df = spark.read.parquet("output/analytics/state_sales")
state_df.show()

spark.stop()