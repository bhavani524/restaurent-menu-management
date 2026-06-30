from pymongo import MongoClient

uri = "mongodb+srv://bonamkanakadurgabhavani_db_user:8etTdoHMXi462t6o@cluster0.qygje0s.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

try:
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    print(client.server_info())
    print("Connected successfully!")
except Exception as e:
    print(e)