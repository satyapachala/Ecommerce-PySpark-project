from flask import Flask, jsonify
from flask_cors import CORS
from pyspark.sql import SparkSession
import os

os.environ["HADOOP_HOME"] = r"C:\hadoop"
os.environ["HADOOP_HOME_DIR"] = r"C:\hadoop"
os.environ["PATH"] = r"C:\hadoop\bin;" + os.environ["PATH"]

app = Flask(__name__)
CORS(app)

spark = (
    SparkSession.builder
    .appName("ECommerceBackend")
    .master("local[*]")
    .getOrCreate()
)

spark.sparkContext.setLogLevel("ERROR")

BASE_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "output",
    "analytics"
)

def read_analytics(folder):

    path = os.path.join(BASE_PATH, folder)

    df = spark.read.parquet(path)

    return [row.asDict() for row in df.collect()]


@app.route("/")
def home():

    return jsonify({
        "message": "E-Commerce Analytics API is running",
        "status": "success"
    })


@app.route("/api/category-sales")
def category_sales():

    data = read_analytics("category_sales")

    return jsonify(data)


@app.route("/api/city-sales")
def city_sales():

    data = read_analytics("city_sales")

    return jsonify(data)


@app.route("/api/customer-sales")
def customer_sales():

    data = read_analytics("customer_sales")

    return jsonify(data)


@app.route("/api/monthly-sales")
def monthly_sales():

    data = read_analytics("monthly_sales")

    return jsonify(data)


@app.route("/api/product-sales")
def product_sales():

    data = read_analytics("product_sales")

    return jsonify(data)


@app.route("/api/state-sales")
def state_sales():

    data = read_analytics("state_sales")

    return jsonify(data)


if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )