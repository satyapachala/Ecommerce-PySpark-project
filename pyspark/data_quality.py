from pyspark.sql import SparkSession
from pyspark.sql.functions import col,sum


spark = (
    SparkSession.builder
    .appName("DataqualityCheck")
    .master("local[*]")
    .getOrCreate()
)
print("spark session started")

customers_df =(
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/customers.csv")
)

products_df = (
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/products.csv")
)

orders_df = (
    spark.read
    .option("header","True")
    .option("inferschema",True)
    .csv("data/raw/orders.csv")
)

print("Customer NULL Values:")

customers_df.select(
    [
        sum(
            col(column).isNull().cast("int")
        ).alias(column)
        for column in customers_df.columns
    ]
).show()

print("Product NULL Values:")

products_df.select(
    [
        sum(
            col(column).isNull().cast("int")
        ).alias(column)
        for column in products_df.columns
    ]
).show()

print("Order NULL Values:")

orders_df.select(
    [
        sum(
            col(column).isNull().cast("int")
        ).alias(column)
        for column in orders_df.columns
    ]
).show()

print("Customer Total Records:")
print(customers_df.count())

print("Customer Distinct Records:")
print(customers_df.distinct().count())

print("Product Total Records:")
print(products_df.count())

print("Product Distinct Records:")
print(products_df.distinct().count())

print("Order Total Records:")
print(orders_df.count())

print("Order Distinct Records:")
print(orders_df.distinct().count())

print("Invalid Quantities:")

orders_df.filter(
    col("quantity") <= 0
).show()

print("Invalid Prices:")

products_df.filter(
    col("price") <= 0
).show()

spark.stop()