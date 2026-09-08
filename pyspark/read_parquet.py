import os

os.environ["HADOOP_HOME"] = r"C:\hadoop"
os.environ["hadoop.home.dir"] = r"C:\hadoop"
os.environ["PATH"] = r"C:\hadoop\bin;" + os.environ["PATH"]

from pyspark.sql import SparkSession

spark = (
    SparkSession.builder
    .appName("ReadParquet")
    .master("local[*]")
    .getOrCreate()
)

print("Spark session started")

sales_df = spark.read.parquet(
    "output/processed/sales"
)

print("Processed Sales Data:")

sales_df.show()

spark.stop()