from pyspark.sql import SparkSession


spark = (
    SparkSession.builder
    .appName("ECommerceProject")   
    .master("local[*]")
    .getOrCreate()
)

print("Spark Session Created Successfully!")
customers_df = (
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/customers.csv")

)
print("customers Data:")
customers_df.show()

print("customer schema:")
customers_df.printSchema()

print("Number of customers:")
print(customers_df.count())
products_df = (
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/products.csv")
)
print("products Data:")
products_df.show()
print("products schema")
products_df.printSchema()
print("Number of products:")
print(products_df.count())

orders_df = (
    spark.read
    .option("header",True)
    .option("inferschema",True)
    .csv("data/raw/orders.csv")
)
print("orders Data:")
orders_df.show()
print("orders schema")
orders_df.printSchema()
print("Number of orders:")
print(orders_df.count())

print("Orders with selected columns:")

orders_df.select(
    "order_id",
    "customer_id",
    "product_id",
    "quantity",
    "order_date"
).show()
spark.stop()